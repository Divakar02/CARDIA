import cv2
import mediapipe as mp
import numpy as np
import time
from collections import deque
import math

# ================= CONFIGURATION =================
STANDING_ANGLE_MAX = 30          # Max angle for standing posture
FALLING_ANGLE_THRESHOLD = 60     # Angle to detect potential fall
FALLEN_ANGLE_MIN = 70           # Min angle for confirmed fallen state
CONFIRM_TIME = 1.5              # Time to confirm fall (seconds)
COOLDOWN_TIME = 5               # Cooldown between fall detections (seconds)
VELOCITY_THRESHOLD = 0.3        # Threshold for sudden movement detection
MIN_TRACKING_POINTS = 6         # Minimum points to track for velocity calculation
# =================================================

# Initialize MediaPipe
mp_pose = mp.solutions.pose
mp_draw = mp.solutions.drawing_utils
pose = mp_pose.Pose(
    static_image_mode=False,
    model_complexity=1,
    smooth_landmarks=True,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

# Initialize camera
cap = cv2.VideoCapture(0)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
cap.set(cv2.CAP_PROP_FPS, 30)

# Check if camera opened successfully
if not cap.isOpened():
    print("Error: Could not open camera.")
    exit()

cv2.namedWindow("Vision-Guard | CARDIA CV Module", cv2.WINDOW_NORMAL)
cv2.resizeWindow("Vision-Guard | CARDIA CV Module", 800, 600)

# State variables
state = "UNKNOWN"
state_time = time.time()
last_fall_time = 0
frame_count = 0
no_person_count = 0
tracking_history = deque(maxlen=10)  # Store recent positions for velocity calculation

# Color definitions
COLORS = {
    "STANDING": (0, 255, 0),        # Green
    "FALL_CANDIDATE": (0, 165, 255), # Orange
    "FALL_CONFIRMED": (0, 0, 255),   # Red
    "UNKNOWN": (128, 128, 128),      # Gray
    "WARNING": (0, 255, 255)         # Yellow
}

# ================= UTILITY FUNCTIONS =================

def calculate_torso_angle(keypoints):
    """Calculate torso angle from vertical (0-180 degrees)"""
    try:
        # Use multiple points for better stability
        left_shoulder = keypoints[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
        right_shoulder = keypoints[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
        left_hip = keypoints[mp_pose.PoseLandmark.LEFT_HIP.value]
        right_hip = keypoints[mp_pose.PoseLandmark.RIGHT_HIP.value]
        
        # Calculate midpoint of shoulders and hips
        shoulder_mid = ((left_shoulder[0] + right_shoulder[0]) / 2,
                       (left_shoulder[1] + right_shoulder[1]) / 2)
        hip_mid = ((left_hip[0] + right_hip[0]) / 2,
                  (left_hip[1] + right_hip[1]) / 2)
        
        # Calculate angle from vertical (y-axis)
        dx = hip_mid[0] - shoulder_mid[0]
        dy = hip_mid[1] - shoulder_mid[1]
        
        # Avoid division by zero
        if abs(dy) < 0.001:
            return 90.0
        
        angle = abs(math.degrees(math.atan2(dx, dy)))
        
        # Normalize angle to 0-180 range
        if angle > 180:
            angle = 360 - angle
        
        return min(angle, 180.0)
    except:
        return 0.0

def calculate_velocity(keypoints):
    """Calculate velocity of keypoints between frames"""
    if not tracking_history:
        return 0.0
    
    if len(tracking_history) < 2:
        return 0.0
    
    # Get current and previous keypoints
    current_kp = keypoints
    prev_kp = tracking_history[-1]
    
    # Calculate average displacement
    total_displacement = 0
    count = 0
    
    for i in range(min(len(current_kp), len(prev_kp))):
        dx = current_kp[i][0] - prev_kp[i][0]
        dy = current_kp[i][1] - prev_kp[i][1]
        displacement = math.sqrt(dx*dx + dy*dy)
        total_displacement += displacement
        count += 1
    
    return total_displacement / count if count > 0 else 0.0

def calculate_height_ratio(keypoints):
    """Calculate ratio of vertical height to detect lying down"""
    try:
        # Get head and feet positions
        nose_y = keypoints[mp_pose.PoseLandmark.NOSE.value][1]
        left_ankle_y = keypoints[mp_pose.PoseLandmark.LEFT_ANKLE.value][1]
        right_ankle_y = keypoints[mp_pose.PoseLandmark.RIGHT_ANKLE.value][1]
        
        # Use the lowest ankle
        feet_y = max(left_ankle_y, right_ankle_y)
        
        # Height ratio (1.0 = standing, lower = lying down)
        return max(0.1, (feet_y - nose_y))
    except:
        return 1.0

def detect_action(keypoints):
    """Detect specific actions/postures"""
    try:
        actions = []
        
        # Get relevant landmarks
        left_shoulder = keypoints[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
        right_shoulder = keypoints[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
        left_wrist = keypoints[mp_pose.PoseLandmark.LEFT_WRIST.value]
        right_wrist = keypoints[mp_pose.PoseLandmark.RIGHT_WRIST.value]
        left_hip = keypoints[mp_pose.PoseLandmark.LEFT_HIP.value]
        right_hip = keypoints[mp_pose.PoseLandmark.RIGHT_HIP.value]
        left_knee = keypoints[mp_pose.PoseLandmark.LEFT_KNEE.value]
        right_knee = keypoints[mp_pose.PoseLandmark.RIGHT_KNEE.value]
        left_ankle = keypoints[mp_pose.PoseLandmark.LEFT_ANKLE.value]
        right_ankle = keypoints[mp_pose.PoseLandmark.RIGHT_ANKLE.value]
        
        # Hands up detection (wrist above shoulder)
        hand_threshold = 0.05
        if left_wrist[1] < left_shoulder[1] - hand_threshold:
            actions.append("Left Hand Up")
        if right_wrist[1] < right_shoulder[1] - hand_threshold:
            actions.append("Right Hand Up")
        
        # Leg raised detection (knee above hip)
        if left_knee[1] < left_hip[1] - 0.05:
            actions.append("Left Leg Up")
        if right_knee[1] < right_hip[1] - 0.05:
            actions.append("Right Leg Up")
        
        # Sitting detection (knees bent, hips lower than knees)
        if left_knee[1] > left_hip[1] and right_knee[1] > right_hip[1]:
            actions.append("Sitting")
        
        # Lying down detection (based on height ratio and torso angle)
        height_ratio = calculate_height_ratio(keypoints)
        torso_angle = calculate_torso_angle(keypoints)
        if height_ratio < 0.3 and torso_angle > 60:
            actions.append("Lying Down")
        
        if not actions:
            actions.append("Neutral")
        
        return ", ".join(actions)
    except:
        return "Unable to detect"

def draw_bounding_box(frame, keypoints, color):
    """Draw bounding box around person"""
    try:
        h, w, _ = frame.shape
        
        # Convert normalized coordinates to pixel values
        xs = [kp[0] * w for kp in keypoints]
        ys = [kp[1] * h for kp in keypoints]
        
        # Calculate bounding box with padding
        padding = 20
        x_min = max(0, int(min(xs)) - padding)
        x_max = min(w, int(max(xs)) + padding)
        y_min = max(0, int(min(ys)) - padding)
        y_max = min(h, int(max(ys)) + padding)
        
        # Draw rectangle
        cv2.rectangle(frame, (x_min, y_min), (x_max, y_max), color, 2)
        
        # Draw label background
        label = f"Person Detected"
        label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)[0]
        cv2.rectangle(frame, (x_min, y_min - label_size[1] - 10), 
                     (x_min + label_size[0] + 10, y_min), color, -1)
        
        # Draw label
        cv2.putText(frame, label, (x_min + 5, y_min - 5),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
    except:
        pass

def draw_state_diagram(frame, current_state):
    """Draw state transition diagram"""
    states = ["UNKNOWN", "STANDING", "FALL_CANDIDATE", "FALL_CONFIRMED"]
    x, y = 20, 180
    
    for state_name in states:
        if state_name == current_state:
            color = COLORS.get(state_name, (255, 255, 255))
            thickness = 3
        else:
            color = (100, 100, 100)
            thickness = 1
        
        cv2.putText(frame, f"• {state_name}", (x, y),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, thickness)
        y += 25

def draw_angle_indicator(frame, angle, position):
    """Visual indicator of torso angle"""
    x, y = position
    radius = 40
    
    # Draw circle
    cv2.circle(frame, (x, y), radius, (50, 50, 50), -1)
    cv2.circle(frame, (x, y), radius, (200, 200, 200), 2)
    
    # Draw angle line
    angle_rad = math.radians(angle)
    end_x = int(x + radius * math.sin(angle_rad))
    end_y = int(y + radius * math.cos(angle_rad))
    
    # Color based on angle
    if angle < STANDING_ANGLE_MAX:
        line_color = COLORS["STANDING"]
    elif angle < FALLING_ANGLE_THRESHOLD:
        line_color = COLORS["WARNING"]
    else:
        line_color = COLORS["FALL_CONFIRMED"]
    
    cv2.line(frame, (x, y), (end_x, end_y), line_color, 3)
    
    # Draw center dot
    cv2.circle(frame, (x, y), 5, (255, 255, 255), -1)
    
    # Draw angle text
    cv2.putText(frame, f"{int(angle)}°", (x-15, y+5),
               cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)

# ================= MAIN LOOP =================
print("Starting Vision-Guard Fall Detection System...")
print("Press 'q' to quit, 'r' to reset state")

while True:
    ret, frame = cap.read()
    if not ret:
        print("Error: Failed to capture frame")
        break
    
    frame_count += 1
    
    # Flip frame horizontally for mirror effect
    frame = cv2.flip(frame, 1)
    
    # Convert to RGB for MediaPipe
    image_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = pose.process(image_rgb)
    
    # Create overlay for status information
    overlay = frame.copy()
    cv2.rectangle(overlay, (10, 10), (630, 200), (0, 0, 0, 180), -1)
    frame = cv2.addWeighted(overlay, 0.6, frame, 0.4, 0)
    
    status_text = "No person detected"
    status_color = COLORS["UNKNOWN"]
    
    if results.pose_landmarks:
        no_person_count = 0
        
        # Extract keypoints
        keypoints = np.array([[lm.x, lm.y] for lm in results.pose_landmarks.landmark])
        
        # Store for velocity calculation
        tracking_history.append(keypoints.copy())
        
        # Draw pose landmarks
        mp_draw.draw_landmarks(
            frame,
            results.pose_landmarks,
            mp_pose.POSE_CONNECTIONS,
            mp_draw.DrawingSpec(color=(0, 255, 0), thickness=2, circle_radius=2),
            mp_draw.DrawingSpec(color=(255, 0, 0), thickness=2)
        )
        
        # Draw bounding box
        draw_bounding_box(frame, keypoints, (0, 255, 0))
        
        # Calculate metrics
        angle = calculate_torso_angle(keypoints)
        velocity = calculate_velocity(keypoints)
        height_ratio = calculate_height_ratio(keypoints)
        action = detect_action(keypoints)
        now = time.time()
        
        # Draw angle indicator
        draw_angle_indicator(frame, angle, (600, 100))
        
        # ---------- STATE MACHINE ----------
        if state == "UNKNOWN":
            if angle < STANDING_ANGLE_MAX and height_ratio > 0.5:
                state = "STANDING"
                state_time = now
                print(f"State changed to STANDING at {now}")
        
        elif state == "STANDING":
            status_text = "STANDING - Monitoring"
            status_color = COLORS["STANDING"]
            
            # Check for potential fall (sudden movement or angle change)
            if (angle > FALLING_ANGLE_THRESHOLD or 
                (velocity > VELOCITY_THRESHOLD and angle > 45)):
                state = "FALL_CANDIDATE"
                state_time = now
                print(f"Potential fall detected at {now}")
        
        elif state == "FALL_CANDIDATE":
            status_text = "POSSIBLE FALL DETECTED"
            status_color = COLORS["FALL_CANDIDATE"]
            
            # If person returns to standing quickly, might be false alarm
            if angle < STANDING_ANGLE_MAX and height_ratio > 0.5:
                state = "STANDING"
                state_time = now
                print("Returned to standing position")
            
            # Confirm fall after CONFIRM_TIME seconds
            elif now - state_time >= CONFIRM_TIME:
                if angle > FALLEN_ANGLE_MIN or height_ratio < 0.3:
                    if now - last_fall_time > COOLDOWN_TIME:
                        state = "FALL_CONFIRMED"
                        last_fall_time = now
                        print(f"!!! FALL CONFIRMED at {now} !!!")
        
        elif state == "FALL_CONFIRMED":
            status_text = "!!! FALL DETECTED - ALERT !!!"
            status_color = COLORS["FALL_CONFIRMED"]
            
            # Flash effect for emergency
            if int(now * 2) % 2 == 0:
                overlay = frame.copy()
                cv2.rectangle(overlay, (0, 0), (frame.shape[1], frame.shape[0]), (0, 0, 255), -1)
                frame = cv2.addWeighted(overlay, 0.2, frame, 0.8, 0)
            
            # Return to standing if person gets up
            if angle < STANDING_ANGLE_MAX and height_ratio > 0.5:
                state = "STANDING"
                state_time = now
                print("Person recovered from fall")
        
        # Update status text with metrics
        status_text = f"{status_text} | Angle: {int(angle)}° | Vel: {velocity:.3f}"
        
        # -------- Display Information --------
        # Main status
        cv2.putText(frame, status_text, (20, 40),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, status_color, 2)
        
        # Metrics
        cv2.putText(frame, f"Posture: {action}", (20, 70),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        cv2.putText(frame, f"Height Ratio: {height_ratio:.2f}", (20, 100),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        cv2.putText(frame, f"Velocity: {velocity:.3f}", (20, 130),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        # State diagram
        draw_state_diagram(frame, state)
        
        # Last fall time
        if last_fall_time > 0:
            time_since_fall = now - last_fall_time
            cv2.putText(frame, f"Last fall: {time_since_fall:.1f}s ago", 
                       (20, frame.shape[0] - 30),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)
    
    else:
        # No person detected
        no_person_count += 1
        if no_person_count > 30 and state != "UNKNOWN":  # 1 second at 30 FPS
            state = "UNKNOWN"
            print("No person detected, resetting to UNKNOWN state")
    
    # FPS counter
    fps = cap.get(cv2.CAP_PROP_FPS)
    cv2.putText(frame, f"FPS: {fps:.1f}", (frame.shape[1] - 100, 30),
               cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 2)
    
    # Instructions
    cv2.putText(frame, "Press 'q' to quit | 'r' to reset", 
               (frame.shape[1] // 2 - 150, frame.shape[0] - 20),
               cv2.FONT_HERSHEY_SIMPLEX, 0.5, (150, 150, 150), 1)
    
    # Display frame
    cv2.imshow("Vision-Guard | CARDIA CV Module", frame)
    
    # Keyboard input
    key = cv2.waitKey(1) & 0xFF
    if key == ord('q'):
        break
    elif key == ord('r'):
        state = "UNKNOWN"
        state_time = time.time()
        print("State reset to UNKNOWN")
    elif key == ord(' '):
        # Pause/resume
        while True:
            key2 = cv2.waitKey(1)
            if key2 == ord(' '):
                break

# Cleanup
cap.release()
cv2.destroyAllWindows()
print("Vision-Guard system terminated.")