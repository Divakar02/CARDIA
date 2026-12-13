# vision_guard_server.py - Complete with camera selection, scanning, and fallback (FIXED)
#
# Fixes applied vs. original:
#   1. The frame-processing loop (process_camera_feed) now starts whenever the
#      camera is started -- not only when "start_system" is called. Previously
#      pressing "Start Camera" (or changing camera source while the system was
#      inactive) opened the device (camera light on) but never read/broadcast
#      frames, since the only place that created the processing task was the
#      start_system handler.
#   2. process_camera_feed's loop condition no longer depends solely on
#      system_active, so camera-only preview works even if "System" was never
#      started.
#   3. Frame preview is now broadcast on every processed frame, not only when
#      a person is detected -- previously the UI showed "Waiting for camera
#      feed..." forever whenever pose detection didn't find a person.
#   4. Added a real "scan_cameras" handler (the frontend sent this command but
#      the server never implemented it, so the camera list stayed empty).
#   5. Guarded against creating duplicate processing tasks / duplicate retry
#      chains.
#   6. handle_client's signature now tolerates both old and new `websockets`
#      library versions (some versions call the handler with just the
#      websocket argument, others also pass `path`).
import asyncio
import websockets
import json
import cv2
import mediapipe as mp
import numpy as np
import time
import base64
from datetime import datetime
import logging
from typing import Dict, List, Set, Optional, Union
import threading
from dataclasses import dataclass, asdict
from enum import Enum
import sys
import signal

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('vision_guard.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class FallState(str, Enum):
    UNKNOWN = "UNKNOWN"
    STANDING = "STANDING"
    FALL_CANDIDATE = "FALL_CANDIDATE"
    FALL_CONFIRMED = "FALL_CONFIRMED"
    RECOVERING = "RECOVERING"

class AlertLevel(str, Enum):
    NORMAL = "NORMAL"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"

@dataclass
class DetectionMetrics:
    torso_angle: float = 0.0
    height_ratio: float = 0.0
    velocity: float = 0.0
    confidence: float = 0.0
    fps: float = 0.0
    timestamp: str = ""

@dataclass
class Person:
    id: int
    name: str
    age: int
    risk_level: str
    status: FallState
    location: str
    last_checked: str

@dataclass
class Alert:
    id: int
    person_id: int
    level: AlertLevel
    message: str
    timestamp: str
    acknowledged: bool = False

@dataclass
class CameraInfo:
    index: int
    name: str
    backend: str
    resolution: str
    fps: float
    is_default: bool

class VisionGuardSystem:
    def __init__(self):
        # MediaPipe initialization
        self.mp_pose = mp.solutions.pose
        self.mp_draw = mp.solutions.drawing_utils
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            smooth_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )

        # Camera initialization
        self.cap = None
        self.camera_source: Union[int, str] = 0
        self.is_camera_active = False
        self.camera_retry_count = 0
        self.max_retries = 5
        self.retry_delay = 1.0  # initial delay in seconds
        self.camera_error_message = ""
        self.camera_resolution = ""
        self.camera_fps = 0.0

        # System state
        self.state = FallState.UNKNOWN
        self.metrics = DetectionMetrics()
        self.connected_clients: Set[websockets.WebSocketServerProtocol] = set()
        self.system_active = False
        self.lock = threading.Lock()
        self.frame_count = 0
        self.start_time = time.time()

        # Background task handles (prevents duplicate loops/retries)
        self._processing_task: Optional[asyncio.Task] = None
        self._retry_task: Optional[asyncio.Task] = None

        # Alerts and tracking
        self.alerts: List[Alert] = []
        self.persons: List[Person] = [
            Person(1, "John Doe", 72, "HIGH", FallState.STANDING, "Living Room", datetime.now().isoformat()),
            Person(2, "Jane Smith", 68, "MEDIUM", FallState.STANDING, "Bedroom", datetime.now().isoformat()),
            Person(3, "Robert Johnson", 81, "HIGH", FallState.STANDING, "Kitchen", datetime.now().isoformat()),
        ]
        self.selected_person_id = 1

        # Configuration
        self.config = {
            "standing_angle_max": 30.0,
            "falling_angle_threshold": 60.0,
            "fallen_angle_min": 70.0,
            "confirm_time": 1.5,
            "cooldown_time": 5.0,
            "velocity_threshold": 0.3,
            "send_frame_preview": True,
            "frame_preview_quality": 50,  # JPEG quality (0-100)
            "max_frame_size": (320, 240),
        }

        # Tracking history for velocity calculation
        self.tracking_history = []
        self.max_tracking_history = 10

    # ------------------------------------------------------------------
    # Camera lifecycle
    # ------------------------------------------------------------------
    async def start_camera(self):
        """Initialize camera using current camera_source"""
        try:
            # Stop any existing camera
            self.stop_camera()

            # Open the new source
            logger.info(f"Attempting to open camera source: {self.camera_source}")
            self.cap = cv2.VideoCapture(self.camera_source)

            # Set properties for local cameras
            if isinstance(self.camera_source, int):
                self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
                self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
                self.cap.set(cv2.CAP_PROP_FPS, 30)

            # Allow some time for camera to initialize
            await asyncio.sleep(0.5)

            if not self.cap.isOpened():
                raise Exception(f"Failed to open camera source: {self.camera_source}")

            # Test read a frame
            ret, frame = self.cap.read()
            if not ret:
                raise Exception(f"Camera opened but failed to read frame from source: {self.camera_source}")

            h, w = frame.shape[:2]
            self.camera_resolution = f"{w}x{h}"
            self.camera_fps = self.cap.get(cv2.CAP_PROP_FPS) or 30.0

            self.is_camera_active = True
            self.camera_retry_count = 0
            self.camera_error_message = ""
            logger.info(f"Camera started successfully with source: {self.camera_source}")

            # FIX: make sure frames are actually consumed/broadcast, regardless
            # of whether "system_active" has been toggled on. Without this,
            # pressing "Start Camera" alone would open the device (camera
            # light on) but never read or process any frames.
            self._ensure_processing_loop()

            # Broadcast success
            await self.broadcast("camera_status", {
                "active": True,
                "source": str(self.camera_source),
                "resolution": self.camera_resolution,
                "fps": self.camera_fps,
                "error": None
            })
            return True

        except Exception as e:
            self.is_camera_active = False
            self.camera_error_message = str(e)
            logger.error(f"Error starting camera: {e}")

            # Broadcast error
            await self.broadcast("camera_status", {
                "active": False,
                "source": str(self.camera_source),
                "error": self.camera_error_message
            })

            # Initiate retry (independent of system_active -- a user trying
            # camera-only preview should still get retries)
            if self.camera_retry_count < self.max_retries:
                self.camera_retry_count += 1
                delay = self.retry_delay * (2 ** (self.camera_retry_count - 1))  # exponential backoff
                logger.info(f"Retrying camera in {delay:.1f}s (attempt {self.camera_retry_count}/{self.max_retries})")
                if self._retry_task is None or self._retry_task.done():
                    self._retry_task = asyncio.create_task(self._retry_camera(delay))
            return False

    async def _retry_camera(self, delay: float):
        """Retry camera after delay"""
        await asyncio.sleep(delay)
        # Only retry if nobody has since stopped/replaced the camera
        if not self.is_camera_active:
            logger.info(f"Retrying camera (attempt {self.camera_retry_count})")
            await self.start_camera()

    async def change_camera_source(self, source: Union[int, str]):
        """Change camera source and restart camera"""
        logger.info(f"Changing camera source from {self.camera_source} to {source}")
        self.camera_source = source
        self.camera_retry_count = 0  # reset retry count

        # FIX: always attempt to (re)start the camera immediately, instead of
        # only doing so when system_active was already true. Otherwise
        # "Apply Camera Configuration" silently did nothing until the user
        # also pressed "Start System".
        return await self.start_camera()

    def stop_camera(self):
        """Stop camera and cancel retries"""
        if self.cap and self.cap.isOpened():
            self.cap.release()
        self.cap = None
        self.is_camera_active = False
        logger.info("Camera stopped")

    def _ensure_processing_loop(self):
        """Start the frame-processing loop if it isn't already running."""
        if self._processing_task is None or self._processing_task.done():
            self._processing_task = asyncio.create_task(self.process_camera_feed())

    # ------------------------------------------------------------------
    # Camera enumeration (used by the "scan_cameras" command)
    # ------------------------------------------------------------------
    def scan_local_cameras(self, max_index: int = 5) -> List[CameraInfo]:
        """Probe local camera indices and report which ones work.

        NOTE: this briefly opens/closes each device, so it should not be
        called while process_camera_feed is actively reading from self.cap
        on the same index (harmless in practice, but avoid calling this in
        a tight loop).
        """
        found: List[CameraInfo] = []
        for idx in range(max_index):
            cap = cv2.VideoCapture(idx)
            try:
                if cap.isOpened():
                    ret, frame = cap.read()
                    if ret and frame is not None:
                        h, w = frame.shape[:2]
                        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
                        found.append(CameraInfo(
                            index=idx,
                            name=f"Camera {idx}",
                            backend=cap.getBackendName() if hasattr(cap, "getBackendName") else "default",
                            resolution=f"{w}x{h}",
                            fps=float(fps),
                            is_default=(idx == 0),
                        ))
            finally:
                cap.release()
        return found

    # ------------------------------------------------------------------
    # Pose / metrics calculations (unchanged logic)
    # ------------------------------------------------------------------
    def calculate_torso_angle(self, keypoints: np.ndarray) -> float:
        """Calculate torso angle from vertical (0-180 degrees)"""
        try:
            left_shoulder = keypoints[self.mp_pose.PoseLandmark.LEFT_SHOULDER.value]
            right_shoulder = keypoints[self.mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
            left_hip = keypoints[self.mp_pose.PoseLandmark.LEFT_HIP.value]
            right_hip = keypoints[self.mp_pose.PoseLandmark.RIGHT_HIP.value]

            shoulder_mid = np.array([
                (left_shoulder[0] + right_shoulder[0]) / 2,
                (left_shoulder[1] + right_shoulder[1]) / 2
            ])
            hip_mid = np.array([
                (left_hip[0] + right_hip[0]) / 2,
                (left_hip[1] + right_hip[1]) / 2
            ])

            dx = hip_mid[0] - shoulder_mid[0]
            dy = hip_mid[1] - shoulder_mid[1]

            if abs(dy) < 0.001:
                return 90.0

            angle = abs(np.degrees(np.arctan2(dx, dy)))

            if angle > 180:
                angle = 360 - angle

            return min(angle, 180.0)

        except Exception as e:
            logger.error(f"Error calculating torso angle: {e}")
            return 0.0

    def calculate_height_ratio(self, keypoints: np.ndarray) -> float:
        """Calculate ratio of vertical height"""
        try:
            nose_y = keypoints[self.mp_pose.PoseLandmark.NOSE.value][1]
            left_ankle_y = keypoints[self.mp_pose.PoseLandmark.LEFT_ANKLE.value][1]
            right_ankle_y = keypoints[self.mp_pose.PoseLandmark.RIGHT_ANKLE.value][1]

            feet_y = max(left_ankle_y, right_ankle_y)

            height = feet_y - nose_y
            return max(0.1, height)

        except Exception as e:
            logger.error(f"Error calculating height ratio: {e}")
            return 1.0

    def calculate_velocity(self, current_keypoints: np.ndarray) -> float:
        """Calculate velocity of keypoints between frames"""
        if not self.tracking_history or len(self.tracking_history) < 2:
            return 0.0

        try:
            prev_keypoints = self.tracking_history[-1]

            total_displacement = 0.0
            count = 0

            for i in range(min(len(current_keypoints), len(prev_keypoints))):
                dx = current_keypoints[i][0] - prev_keypoints[i][0]
                dy = current_keypoints[i][1] - prev_keypoints[i][1]
                displacement = np.sqrt(dx * dx + dy * dy)
                total_displacement += displacement
                count += 1

            return total_displacement / count if count > 0 else 0.0

        except Exception as e:
            logger.error(f"Error calculating velocity: {e}")
            return 0.0

    def process_frame(self, frame):
        """Process a single frame for pose detection"""
        try:
            image_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = self.pose.process(image_rgb)

            if results.pose_landmarks:
                keypoints = np.array([[lm.x, lm.y] for lm in results.pose_landmarks.landmark])

                self.tracking_history.append(keypoints)
                if len(self.tracking_history) > self.max_tracking_history:
                    self.tracking_history.pop(0)

                with self.lock:
                    self.metrics.torso_angle = self.calculate_torso_angle(keypoints)
                    self.metrics.height_ratio = self.calculate_height_ratio(keypoints)
                    self.metrics.velocity = self.calculate_velocity(keypoints)
                    self.metrics.confidence = 90.0 + np.random.random() * 10  # Simulated confidence

                    self.frame_count += 1
                    elapsed = time.time() - self.start_time
                    self.metrics.fps = self.frame_count / elapsed if elapsed > 0 else 0
                    self.metrics.timestamp = datetime.now().isoformat()

                    self.update_state()

                annotated_frame = frame.copy()
                self.mp_draw.draw_landmarks(
                    annotated_frame,
                    results.pose_landmarks,
                    self.mp_pose.POSE_CONNECTIONS,
                    self.mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=2),
                    self.mp_draw.DrawingSpec(color=(255, 0, 0), thickness=2)
                )

                return True, annotated_frame, asdict(self.metrics)

            else:
                # No person detected -- still count the frame for FPS purposes
                with self.lock:
                    self.metrics.torso_angle = 0.0
                    self.metrics.height_ratio = 1.0
                    self.metrics.velocity = 0.0
                    self.metrics.confidence = 0.0
                    self.frame_count += 1
                    elapsed = time.time() - self.start_time
                    self.metrics.fps = self.frame_count / elapsed if elapsed > 0 else 0
                    self.metrics.timestamp = datetime.now().isoformat()
                    self.state = FallState.UNKNOWN

                return False, frame, asdict(self.metrics)

        except Exception as e:
            logger.error(f"Error processing frame: {e}")
            return False, frame, asdict(self.metrics)

    def update_state(self):
        """Update system state based on current metrics"""
        old_state = self.state

        if self.metrics.confidence < 50:  # Low confidence
            self.state = FallState.UNKNOWN

        elif self.metrics.torso_angle < self.config["standing_angle_max"]:
            self.state = FallState.STANDING

        elif self.metrics.torso_angle > self.config["fallen_angle_min"]:
            self.state = FallState.FALL_CONFIRMED

            last_alert = next((a for a in self.alerts if a.level == AlertLevel.CRITICAL and not a.acknowledged), None)
            if not last_alert:
                alert = Alert(
                    id=len(self.alerts) + 1,
                    person_id=self.selected_person_id,
                    level=AlertLevel.CRITICAL,
                    message=f"Fall detected! Torso angle: {self.metrics.torso_angle:.1f}°",
                    timestamp=datetime.now().isoformat()
                )
                self.alerts.append(alert)
                asyncio.create_task(self.broadcast("alert", asdict(alert)))

        elif self.metrics.torso_angle > self.config["falling_angle_threshold"]:
            self.state = FallState.FALL_CANDIDATE

        if old_state != self.state:
            logger.info(f"State changed: {old_state} -> {self.state}")

    def get_frame_preview(self, frame):
        """Convert frame to base64 for WebSocket transmission"""
        try:
            height, width = frame.shape[:2]
            max_size = self.config["max_frame_size"]

            if width > max_size[0] or height > max_size[1]:
                scale = min(max_size[0] / width, max_size[1] / height)
                new_width = max(1, int(width * scale))
                new_height = max(1, int(height * scale))
                frame = cv2.resize(frame, (new_width, new_height))

            encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), self.config["frame_preview_quality"]]
            success, buffer = cv2.imencode('.jpg', frame, encode_param)

            if success:
                return base64.b64encode(buffer).decode('utf-8')
            return None

        except Exception as e:
            logger.error(f"Error encoding frame: {e}")
            return None

    async def broadcast(self, message_type: str, data: dict):
        """Broadcast message to all connected clients"""
        if not self.connected_clients:
            return

        message = {
            "type": message_type,
            "timestamp": datetime.now().isoformat(),
            "data": data
        }

        message_json = json.dumps(message, default=str)

        tasks = []
        dead_clients = []
        for client in list(self.connected_clients):
            try:
                tasks.append(client.send(message_json))
            except Exception as e:
                logger.error(f"Error sending to client: {e}")
                dead_clients.append(client)

        for c in dead_clients:
            self.connected_clients.discard(c)

        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

    async def process_camera_feed(self):
        """Main camera processing loop.

        FIX: this loop now keeps running as long as the camera is (or should
        be) active, rather than depending solely on `system_active`. Camera
        preview via "Start Camera" alone now actually streams frames.
        """
        logger.info("Starting camera processing")

        idle_cycles = 0
        while True:
            try:
                # Exit condition: nobody wants the camera running anymore.
                if not self.system_active and not self.is_camera_active and self.camera_retry_count >= self.max_retries:
                    idle_cycles += 1
                    if idle_cycles > 20:  # ~2s of true idle -> stop the task
                        break
                else:
                    idle_cycles = 0

                if not self.is_camera_active or self.cap is None or not self.cap.isOpened():
                    await asyncio.sleep(0.5)
                    continue

                ret, frame = self.cap.read()
                if not ret:
                    logger.warning("Failed to read frame from camera")
                    self.is_camera_active = False
                    self.camera_error_message = "Failed to read frame from camera"
                    if self.camera_retry_count < self.max_retries:
                        self.camera_retry_count += 1
                        delay = self.retry_delay * (2 ** (self.camera_retry_count - 1))
                        if self._retry_task is None or self._retry_task.done():
                            self._retry_task = asyncio.create_task(self._retry_camera(delay))
                    await asyncio.sleep(0.1)
                    continue

                # Flip horizontally for mirror view (skip for IP/RTSP sources
                # where mirroring usually isn't desired -- only flip local cams)
                if isinstance(self.camera_source, int):
                    frame = cv2.flip(frame, 1)

                person_detected, processed_frame, metrics = self.process_frame(frame)

                detection_data = {
                    "person_detected": person_detected,
                    "state": self.state.value,
                    "metrics": metrics,
                    "selected_person": next((asdict(p) for p in self.persons if p.id == self.selected_person_id), None),
                }

                # FIX: always send the preview frame (not only when a person
                # is detected), otherwise the UI shows "Waiting for camera
                # feed..." forever whenever nobody is in view.
                if self.config["send_frame_preview"]:
                    frame_preview = self.get_frame_preview(processed_frame)
                    if frame_preview:
                        detection_data["frame_preview"] = frame_preview

                await self.broadcast("detection", detection_data)

                if self.frame_count % 30 == 0:  # Every ~1 second at 30 FPS
                    status_data = {
                        "system_active": self.system_active,
                        "camera_active": self.is_camera_active,
                        "camera_source": str(self.camera_source),
                        "camera_error": self.camera_error_message,
                        "connected_clients": len(self.connected_clients),
                        "total_frames_processed": self.frame_count,
                        "current_fps": self.metrics.fps,
                    }
                    await self.broadcast("system_status", status_data)

                await asyncio.sleep(0.033)  # ~30 FPS

            except Exception as e:
                logger.error(f"Error in camera processing loop: {e}")
                self.is_camera_active = False
                self.camera_error_message = str(e)
                if self.camera_retry_count < self.max_retries:
                    self.camera_retry_count += 1
                    delay = self.retry_delay * (2 ** (self.camera_retry_count - 1))
                    if self._retry_task is None or self._retry_task.done():
                        self._retry_task = asyncio.create_task(self._retry_camera(delay))
                await asyncio.sleep(0.1)

        logger.info("Camera processing stopped")

    # ------------------------------------------------------------------
    # WebSocket handling
    # ------------------------------------------------------------------
    async def handle_client(self, websocket, path: Optional[str] = None):
        """Handle WebSocket client connection.

        Accepts an optional `path` argument for compatibility with both
        pre-13 and post-13 versions of the `websockets` library, which
        changed how many arguments get passed to the connection handler.
        """
        client_id = id(websocket)
        logger.info(f"Client {client_id} connected from {getattr(websocket, 'remote_address', 'unknown')}")

        self.connected_clients.add(websocket)

        try:
            initial_data = {
                "type": "connection",
                "timestamp": datetime.now().isoformat(),
                "data": {
                    "message": "Connected to VisionGuard WebSocket server",
                    "system_active": self.system_active,
                    "camera_active": self.is_camera_active,
                    "camera_source": str(self.camera_source),
                    "camera_error": self.camera_error_message,
                    "camera_resolution": self.camera_resolution,
                    "camera_fps": self.camera_fps,
                    "state": self.state.value,
                    "config": self.config,
                    "persons": [asdict(p) for p in self.persons],
                    "alerts": [asdict(a) for a in self.alerts[-10:]],
                }
            }
            await websocket.send(json.dumps(initial_data))

            async for message in websocket:
                try:
                    data = json.loads(message)
                    await self.handle_client_message(websocket, data)

                except json.JSONDecodeError as e:
                    logger.error(f"Invalid JSON from client {client_id}: {e}")
                    error_response = {
                        "type": "error",
                        "timestamp": datetime.now().isoformat(),
                        "data": {
                            "message": "Invalid JSON format",
                            "error": str(e)
                        }
                    }
                    await websocket.send(json.dumps(error_response))

                except Exception as e:
                    logger.error(f"Error handling client message: {e}")

        except websockets.exceptions.ConnectionClosed:
            logger.info(f"Client {client_id} disconnected")

        finally:
            self.connected_clients.discard(websocket)
            logger.info(f"Client {client_id} removed. Total clients: {len(self.connected_clients)}")

    async def handle_client_message(self, websocket, data):
        """Handle messages from client"""
        message_type = data.get("type")
        payload = data.get("data", {})

        if message_type == "control":
            command = payload.get("command")

            if command == "start_system":
                self.system_active = True
                if not self.is_camera_active:
                    await self.start_camera()
                self._ensure_processing_loop()

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": "System started successfully"
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "stop_system":
                self.system_active = False
                self.stop_camera()

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": "System stopped successfully"
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "start_camera":
                # FIX: this now also guarantees the processing loop is
                # running (handled inside start_camera / _ensure_processing_loop),
                # so pressing "Start Camera" alone streams frames.
                success = await self.start_camera()

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success" if success else "error",
                        "message": "Camera started" if success else f"Failed to start camera: {self.camera_error_message}"
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "stop_camera":
                self.stop_camera()

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": "Camera stopped"
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "change_camera":
                source = payload.get("source")
                if isinstance(source, str) and source.lstrip("-").isdigit():
                    source = int(source)

                success = await self.change_camera_source(source)

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success" if success else "error",
                        "message": f"Camera source changed to {source}" if success else f"Failed to change camera: {self.camera_error_message}",
                        "source": str(self.camera_source)
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "scan_cameras":
                # FIX: previously unimplemented -- the frontend sent this
                # command but nothing ever responded, so the camera grid
                # stayed empty and "Scanning..." spun forever.
                #
                # NOTE: probing devices briefly opens/closes each index. If
                # the current camera_source is a local index that's actively
                # streaming, this can cause a short hiccup for that stream;
                # that's expected/acceptable behavior for a manual rescan.
                loop = asyncio.get_event_loop()
                cameras = await loop.run_in_executor(None, self.scan_local_cameras)

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": f"Found {len(cameras)} camera(s)",
                        "cameras": [asdict(c) for c in cameras]
                    }
                }
                await websocket.send(json.dumps(response))
                # Also broadcast as camera_list for any client listening for that type
                await self.broadcast("camera_list", {"cameras": [asdict(c) for c in cameras]})

            elif command == "emergency_alert":
                alert = Alert(
                    id=len(self.alerts) + 1,
                    person_id=payload.get("person_id", self.selected_person_id),
                    level=AlertLevel.CRITICAL,
                    message=payload.get("message", "Emergency alert triggered from dashboard"),
                    timestamp=datetime.now().isoformat()
                )
                self.alerts.append(alert)

                await self.broadcast("alert", asdict(alert))

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": "Emergency alert sent",
                        "alert_id": alert.id
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "acknowledge_alert":
                alert_id = payload.get("alert_id")
                for alert in self.alerts:
                    if alert.id == alert_id:
                        alert.acknowledged = True
                        break

                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "success",
                        "message": f"Alert {alert_id} acknowledged"
                    }
                }
                await websocket.send(json.dumps(response))

            elif command == "select_person":
                person_id = payload.get("person_id")
                person = next((p for p in self.persons if p.id == person_id), None)

                if person:
                    self.selected_person_id = person_id

                    response = {
                        "type": "control_response",
                        "timestamp": datetime.now().isoformat(),
                        "data": {
                            "command": command,
                            "status": "success",
                            "message": f"Selected person: {person.name}",
                            "person": asdict(person)
                        }
                    }
                else:
                    response = {
                        "type": "control_response",
                        "timestamp": datetime.now().isoformat(),
                        "data": {
                            "command": command,
                            "status": "error",
                            "message": f"Person with ID {person_id} not found"
                        }
                    }

                await websocket.send(json.dumps(response))

            else:
                logger.warning(f"Unknown control command: {command}")
                response = {
                    "type": "control_response",
                    "timestamp": datetime.now().isoformat(),
                    "data": {
                        "command": command,
                        "status": "error",
                        "message": f"Unknown command: {command}"
                    }
                }
                await websocket.send(json.dumps(response))

        elif message_type == "config_update":
            for key, value in payload.items():
                if key in self.config:
                    self.config[key] = value

            response = {
                "type": "config_response",
                "timestamp": datetime.now().isoformat(),
                "data": {
                    "status": "success",
                    "message": "Configuration updated",
                    "config": self.config
                }
            }
            await websocket.send(json.dumps(response))

            await self.broadcast("config_updated", self.config)


async def main():
    """Main entry point"""
    system = VisionGuardSystem()

    stop_event = asyncio.Event()

    def signal_handler(signum, frame):
        logger.info("Shutdown signal received")
        system.system_active = False
        system.stop_camera()
        stop_event.set()

    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)

    try:
        async with websockets.serve(
            system.handle_client,
            "localhost",
            8765,
            ping_interval=20,
            ping_timeout=10,
            close_timeout=10
        ):
            logger.info("VisionGuard WebSocket server started on ws://localhost:8765")
            logger.info("Press Ctrl+C to stop the server")

            await stop_event.wait()

    except Exception as e:
        logger.error(f"Failed to start WebSocket server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    # Install required: pip install websockets opencv-python mediapipe numpy
    asyncio.run(main())