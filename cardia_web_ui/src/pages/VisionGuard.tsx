// VisionGuard.tsx - Professional Fall Detection Page with Enhanced Camera Selection (FIXED)
//
// Fixes applied vs. original (to match the corrected backend):
//   1. scanForCameras() results arrive as a `control_response` with
//      command === 'scan_cameras' (the server never sends a bare
//      `camera_list` type on its own event loop tick) -- that branch already
//      existed but had a stale-closure bug: `selectedCameraId` was read
//      inside a useCallback with an empty dependency array, so the
//      auto-select-first-camera logic could use an outdated value. Fixed by
//      using a functional state update instead of reading the outer state.
//   2. `camera_list` message type (server also broadcasts this to everyone)
//      is now handled the same way as `control_response` for scan results.
//   3. Guarded WebSocket sends so we don't throw when `ws` is stale right
//      after a reconnect.
//   4. Minor null-safety: `cameraSource` is now always treated as a string
//      before calling `.includes` / `.length`.
//   5. Apply-camera button now also disabled while camera is actively being
//      scanned, to avoid racing a scan and a change_camera call.
import { AppLayout } from "@/components/layout/AppLayout";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Activity, AlertTriangle, Camera, Clock, Cpu,
  Eye, LineChart, MapPin, Pause, Play,
  Shield, User, Zap, Wifi, WifiOff,
  Phone, MessageSquare, Navigation, Bell,
  ChevronRight, AlertCircle, CheckCircle2, RefreshCw,
  Video, VideoOff, Settings, Info, CheckCircle,
  XCircle, RotateCw, MonitorSmartphone, Webcam,
  Network, HardDrive, Maximize2, Minimize2
} from 'lucide-react';

// Type Definitions
type FallState = 'UNKNOWN' | 'STANDING' | 'FALL_CANDIDATE' | 'FALL_CONFIRMED' | 'RECOVERING';

interface CameraInfo {
  index: number;
  name: string;
  backend: string;
  resolution: string;
  fps: number;
  is_default: boolean;
}

interface DetectionMetrics {
  torsoAngle?: number;
  heightRatio?: number;
  velocity?: number;
  confidence?: number;
  fps?: number;
  timestamp?: string;
}

interface Alert {
  id: number;
  personId: number;
  level: 'NORMAL' | 'WARNING' | 'CRITICAL';
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

interface WebSocketMessage {
  type: string;
  timestamp: string;
  data: any;
}

const VisionGuard: React.FC = () => {

  const SIMBRIDGE_API = "http://10.203.23.150:9090";

  // WebSocket connection state
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');

  // System state
  const [systemActive, setSystemActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraSource, setCameraSource] = useState<string>('0');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraResolution, setCameraResolution] = useState<string>('');
  const [cameraFps, setCameraFps] = useState<number>(0);
  const [fallState, setFallState] = useState<FallState>('UNKNOWN');
  const [currentMetrics, setCurrentMetrics] = useState<DetectionMetrics>({
    torsoAngle: 0,
    heightRatio: 1.0,
    velocity: 0,
    confidence: 0,
    fps: 0,
    timestamp: new Date().toISOString(),
  });

  // Camera selection state
  const [availableCameras, setAvailableCameras] = useState<CameraInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('0');
  const [customCameraUrl, setCustomCameraUrl] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [isChangingCamera, setIsChangingCamera] = useState(false);
  const [isScanningCameras, setIsScanningCameras] = useState(false);
  const [showCameraDetails, setShowCameraDetails] = useState(false);

  // Alert state
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: 1, personId: 1, level: 'NORMAL', message: 'System initialized successfully', timestamp: new Date().toISOString(), acknowledged: true },
  ]);

  const [framePreview, setFramePreview] = useState<string | null>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsRecipients, setSmsRecipients] = useState<string>('');
  const [smsMessage, setSmsMessage] = useState<string>('Emergency: Fall detected at [Location]. Immediate assistance required.');
  const [emergencyAction, setEmergencyAction] = useState<'call' | 'alert' | 'location'>('call');

  // UI state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  // Refs
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const messageQueueRef = useRef<any[]>([]);
  const isMountedRef = useRef(true);

  // Keep a ref in sync with the ws state so sendWebSocketMessage always sees
  // the latest socket, even inside stale closures.
  useEffect(() => {
    wsRef.current = ws;
  }, [ws]);

  // FIX: auto-dismiss timer for the emergency modal, moved to a proper
  // top-level useEffect. The original called `useEffect(...)` conditionally
  // from inside JSX (`{showEmergencyModal && ( useEffect(...) )}`), which
  // violates the Rules of Hooks -- a hook must never be called conditionally,
  // since React relies on hooks being called in the same order on every
  // render. This can desync state and cause unpredictable behavior
  // (including the UI appearing to freeze) whenever a fall alert fires.
  useEffect(() => {
    if (!showEmergencyModal) return;
    const timer = setTimeout(() => {
      setShowEmergencyModal(false);
    }, 30000);
    return () => clearTimeout(timer);
  }, [showEmergencyModal]);

  // Apply a fresh camera list coming from either `camera_list` broadcasts or
  // `control_response` (scan_cameras) messages.
  const applyCameraList = useCallback((cameras: CameraInfo[]) => {
    setAvailableCameras(cameras);
    setIsScanningCameras(false);

    if (cameras.length > 0) {
      // FIX: use functional update so we always compare against the latest
      // selectedCameraId instead of one captured in a stale closure.
      setSelectedCameraId(prev => {
        const stillValid = cameras.some(cam => cam.index.toString() === prev);
        if (stillValid && prev) return prev;
        const defaultCam = cameras.find(cam => cam.is_default) || cameras[0];
        return defaultCam.index.toString();
      });
    }
  }, []);

  // WebSocket connection management
  const connectWebSocket = useCallback(() => {
    if (!isMountedRef.current) return;

    const wsUrl = 'ws://localhost:8765';
    const websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setConnectionStatus('Connected');

      // Process any queued messages
      while (messageQueueRef.current.length > 0) {
        const message = messageQueueRef.current.shift();
        websocket.send(JSON.stringify(message));
      }

      // Request camera list shortly after connecting
      setTimeout(() => {
        websocket.send(JSON.stringify({
          type: 'control',
          data: { command: 'scan_cameras' }
        }));
        setIsScanningCameras(true);
      }, 500);
    };

    websocket.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        handleWebSocketMessage(message);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnected(false);
      setConnectionStatus('Error');
    };

    websocket.onclose = () => {
      setIsConnected(false);
      setConnectionStatus('Disconnected');

      // Attempt to reconnect after 3 seconds
      if (isMountedRef.current) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket();
        }, 3000);
      }
    };

    setWs(websocket);
  }, []);

  const sendWebSocketMessage = useCallback((message: any) => {
    const socket = wsRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    } else {
      messageQueueRef.current.push(message);
    }
  }, []);

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'connection':
        console.log('Connection established');
        if (message.data.camera_source) {
          setCameraSource(String(message.data.camera_source));
          setSelectedCameraId(String(message.data.camera_source));
        }
        if (message.data.camera_error) {
          setCameraError(message.data.camera_error);
        }
        if (message.data.camera_resolution) {
          setCameraResolution(message.data.camera_resolution);
        }
        if (message.data.camera_fps) {
          setCameraFps(message.data.camera_fps);
        }
        setCameraActive(message.data.camera_active || false);
        setSystemActive(message.data.system_active || false);
        break;

      case 'camera_list':
        if (message.data.cameras) {
          applyCameraList(message.data.cameras);
        }
        break;

      case 'detection':
        const detectionData = message.data;
        // FIX: previously metrics/frame only updated when person_detected
        // was true. The backend now always sends a frame_preview, so mirror
        // that here -- update metrics/preview whenever data is present,
        // regardless of detection status, so the feed never appears frozen.
        setCurrentMetrics(prev => ({
          torsoAngle: detectionData.metrics?.torso_angle ?? prev.torsoAngle ?? 0,
          heightRatio: detectionData.metrics?.height_ratio ?? prev.heightRatio ?? 1.0,
          velocity: detectionData.metrics?.velocity ?? prev.velocity ?? 0,
          confidence: detectionData.metrics?.confidence ?? prev.confidence ?? 0,
          fps: detectionData.metrics?.fps ?? prev.fps ?? 0,
          timestamp: detectionData.metrics?.timestamp ?? prev.timestamp ?? new Date().toISOString(),
        }));

        if (detectionData.state) {
          setFallState(detectionData.state);
        }

        if (detectionData.frame_preview) {
          setFramePreview(`data:image/jpeg;base64,${detectionData.frame_preview}`);
        }
        break;

      case 'system_status':
        const statusData = message.data;
        setSystemActive(statusData.system_active);
        setCameraActive(statusData.camera_active);
        if (statusData.camera_source) {
          setCameraSource(String(statusData.camera_source));
        }
        setCameraError(statusData.camera_error || null);
        break;

      case 'camera_status':
        const camData = message.data;
        setCameraActive(camData.active);
        if (camData.source) {
          setCameraSource(String(camData.source));
        }
        if (camData.resolution) {
          setCameraResolution(camData.resolution);
        }
        if (camData.fps) {
          setCameraFps(camData.fps);
        }
        setCameraError(camData.error || null);
        setIsChangingCamera(false);
        break;

      case 'alert':
        const newAlert = message.data as Alert;
        setAlerts(prev => [newAlert, ...prev.slice(0, 9)]);

        if (newAlert.level === 'CRITICAL' && !newAlert.acknowledged) {
          setShowEmergencyModal(true);
        }
        break;

      case 'control_response':
        console.log('Control response:', message.data);
        if (message.data.command === 'change_camera') {
          setIsChangingCamera(false);
          if (message.data.status === 'error') {
            setCameraError(message.data.message);
          }
        } else if (message.data.command === 'scan_cameras') {
          if (message.data.cameras) {
            applyCameraList(message.data.cameras);
          } else {
            setIsScanningCameras(false);
          }
        } else if (message.data.command === 'start_camera' && message.data.status === 'error') {
          setCameraError(message.data.message);
        }
        break;
    }
  }, [applyCameraList]);

  // Initialize WebSocket connection
  useEffect(() => {
    isMountedRef.current = true;
    connectWebSocket();

    return () => {
      isMountedRef.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      wsRef.current?.close();
    };
  }, [connectWebSocket]);

  // Scan for cameras
  const scanForCameras = () => {
    setIsScanningCameras(true);
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'scan_cameras' }
    });
  };

  // Control functions
  const startSystem = () => {
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'start_system' }
    });
  };

  const stopSystem = () => {
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'stop_system' }
    });
  };

  const startCamera = () => {
    setCameraError(null);
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'start_camera' }
    });
  };

  const stopCamera = () => {
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'stop_camera' }
    });
  };

  const changeCamera = () => {
    let source: number | string;

    if (showCustomInput) {
      source = customCameraUrl.trim() || '0';
    } else {
      source = parseInt(selectedCameraId, 10);
      if (Number.isNaN(source)) {
        source = 0;
      }
    }

    setIsChangingCamera(true);
    setCameraError(null);

    sendWebSocketMessage({
      type: 'control',
      data: { command: 'change_camera', source }
    });
  };

  const toggleFullscreen = () => {
    if (!fullscreenRef.current) return;

    if (!isFullscreen) {
      if (fullscreenRef.current.requestFullscreen) {
        fullscreenRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  // API Functions with enhanced error handling
  const makeEmergencyCall = async () => {
    try {
      console.log('Attempting to make call to:', SIMBRIDGE_API + '/make-call');
      const response = await fetch(SIMBRIDGE_API + '/make-call', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ number: "+918072308338" })
      });

      const data = await response.text();
      console.log('Call response:', response.status, data);

      if (response.ok) {
        alert('✅ Emergency call initiated to Care Taker');
        setAlerts(prev => [{
          id: Date.now(),
          personId: 1,
          level: 'WARNING',
          message: 'Emergency call initiated to care taker',
          timestamp: new Date().toISOString(),
          acknowledged: false
        }, ...prev.slice(0, 9)]);
      } else {
        alert(`❌ Failed to initiate emergency call: ${response.status} - ${data}`);
      }
    } catch (error) {
      console.error('Error making emergency call:', error);
      alert(`❌ Error making emergency call: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const sendBulkSMS = async (numbers: string[], message: string) => {
    const results = [];
    for (const number of numbers) {
      try {
        console.log(`Sending SMS to ${number}`);
        const response = await fetch(SIMBRIDGE_API + "/send-sms", {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            number: number.trim(),
            message: message
          })
        });

        const data = await response.text();
        results.push({
          number,
          success: response.ok,
          status: response.status,
          data: data
        });

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        results.push({
          number,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return results;
  };

  const sendLocationAlert = async () => {
    const numbers = smsRecipients.split(',').map(num => num.trim()).filter(num => num);
    if (numbers.length === 0) {
      alert('Please enter at least one phone number');
      return;
    }

    let locationMessage = "Location unavailable";
    try {
      if (navigator.geolocation) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          });
        });

        locationMessage = `Current Location: https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
      }
    } catch (error) {
      console.log('Geolocation error:', error);
      locationMessage = "Current Location: 123 Main St, Care Facility. Coordinates: 40.7128° N, 74.0060° W";
    }

    const message = `${smsMessage}\n\n📍 ${locationMessage}`;

    const results = await sendBulkSMS(numbers, message);

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.filter(r => !r.success).length;

    if (failedCount === 0) {
      alert(`✅ Location alerts sent successfully to ${successCount} recipient(s)`);
      setAlerts(prev => [{
        id: Date.now(),
        personId: 1,
        level: 'WARNING',
        message: `Location shared with ${successCount} caregiver(s)`,
        timestamp: new Date().toISOString(),
        acknowledged: false
      }, ...prev.slice(0, 9)]);
    } else {
      alert(`⚠️ Sent to ${successCount}/${numbers.length} recipients. ${failedCount} failed. Check console for details.`);
      console.log('SMS Results:', results);
    }

    setShowSmsModal(false);
  };

  const sendAlertToCaregivers = async () => {
    const numbers = smsRecipients.split(',').map(num => num.trim()).filter(num => num);
    if (numbers.length === 0) {
      alert('Please enter at least one phone number');
      return;
    }

    const alertMessage = `${smsMessage}\n\n🚨 EMERGENCY: Fall detected! Immediate assistance required.`;

    const results = await sendBulkSMS(numbers, alertMessage);

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.filter(r => !r.success).length;

    if (failedCount === 0) {
      alert(`✅ Alerts sent successfully to ${successCount} caregiver(s)`);
      setAlerts(prev => [{
        id: Date.now(),
        personId: 1,
        level: 'CRITICAL',
        message: `Emergency alert sent to ${successCount} caregiver(s)`,
        timestamp: new Date().toISOString(),
        acknowledged: false
      }, ...prev.slice(0, 9)]);
    } else {
      alert(`⚠️ Sent to ${successCount}/${numbers.length} recipients. ${failedCount} failed. Check console for details.`);
      console.log('Alert Results:', results);
    }

    setShowSmsModal(false);
  };

  const handleEmergencyAction = async (action: 'call' | 'alert' | 'location') => {
    setEmergencyAction(action);

    if (action === 'call') {
      await makeEmergencyCall();
    } else {
      setShowSmsModal(true);
    }
  };

  const acknowledgeAlert = (alertId: number) => {
    sendWebSocketMessage({
      type: 'control',
      data: { command: 'acknowledge_alert', alert_id: alertId }
    });

    setAlerts(prev => prev.map(alert =>
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  // Safe value getters
  const getSafeTorsoAngle = () => currentMetrics.torsoAngle || 0;
  const getSafeVelocity = () => currentMetrics.velocity || 0;
  const getSafeHeightRatio = () => currentMetrics.heightRatio || 1.0;
  const getSafeConfidence = () => currentMetrics.confidence || 0;
  const getSafeFps = () => currentMetrics.fps || 0;
  const getSafeTimestamp = () => currentMetrics.timestamp || new Date().toISOString();
  const getSafeCameraSource = () => cameraSource || '';

  // State color mapping
  const stateColors = {
    UNKNOWN: 'bg-gray-500',
    STANDING: 'bg-emerald-500',
    FALL_CANDIDATE: 'bg-amber-500',
    FALL_CONFIRMED: 'bg-red-500',
    RECOVERING: 'bg-blue-500',
  };

  const stateTextColors = {
    UNKNOWN: 'text-gray-400',
    STANDING: 'text-emerald-400',
    FALL_CANDIDATE: 'text-amber-400',
    FALL_CONFIRMED: 'text-red-400',
    RECOVERING: 'text-blue-400',
  };

  const alertLevelColors = {
    NORMAL: 'border-l-4 border-emerald-500 bg-emerald-500/10',
    WARNING: 'border-l-4 border-amber-500 bg-amber-500/10',
    CRITICAL: 'border-l-4 border-red-500 bg-red-500/10',
  };

  // Calculate angle for visual indicator
  const angleIndicatorRotation = Math.min(getSafeTorsoAngle(), 180);

  // Get selected camera details
  const selectedCamera = availableCameras.find(cam => cam.index.toString() === selectedCameraId);

  return (
    <AppLayout>
    <div className="relative space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
            <Eye className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">VisionGuard Fall Detection</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Professional monitoring system</span>
              <div className="flex items-center ml-2">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className={isConnected ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-red-600 dark:text-red-400 font-medium'}>
                  {connectionStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={systemActive ? stopSystem : startSystem}
            className={`px-5 py-2.5 rounded-lg font-medium flex items-center space-x-2 transition-all shadow-md ${
              systemActive
                ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white'
                : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white'
            }`}
          >
            {systemActive ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Stop System</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start System</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Camera Feed & Metrics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Camera Feed Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h2 className="font-semibold text-gray-900 dark:text-white">Live Camera Feed</h2>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${
                    cameraActive
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                  }`}>
                    {cameraActive ? (
                      <>
                        <Video className="w-3 h-3 mr-1" />
                        <span>LIVE</span>
                      </>
                    ) : (
                      <>
                        <VideoOff className="w-3 h-3 mr-1" />
                        <span>OFFLINE</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Toggle fullscreen"
                  >
                    <Maximize2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <div className={`px-4 py-1.5 rounded-lg ${stateColors[fallState]} text-white font-medium shadow-md`}>
                    {fallState.replace('_', ' ')}
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={fullscreenRef}
              className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center group"
            >
              {framePreview ? (
                <img
                  src={framePreview}
                  alt="Camera Feed"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-8">
                  <div className="relative w-48 h-48 mx-auto mb-6">
                    {/* Circular Background with Pulse Effect */}
                    <div className="absolute inset-0 border-4 border-gray-700 rounded-full animate-pulse"></div>
                    <div className="absolute inset-2 border-2 border-gray-600 rounded-full"></div>

                    {/* Angle Meter */}
                    <div
                      className="absolute top-1/2 left-1/2 w-24 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500 origin-left rounded-full shadow-lg"
                      style={{ transform: `rotate(${angleIndicatorRotation}deg)` }}
                    ></div>

                    {/* Center Point */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-lg"></div>

                    {/* Current Angle Display */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-3xl font-bold text-white drop-shadow-lg">
                      {Math.round(getSafeTorsoAngle())}°
                    </div>
                  </div>
                  <p className="text-gray-400 text-lg">
                    {cameraActive ? 'Waiting for camera feed...' : 'Camera is not active'}
                  </p>
                  {cameraError && (
                    <div className="mt-4 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg">
                      <p className="text-red-400 text-sm">Error: {cameraError}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Camera Info Overlay */}
              {cameraActive && (
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm flex items-center space-x-3">
                  <span className="flex items-center">
                    <Video className="w-3 h-3 mr-1 text-emerald-400" />
                    {cameraResolution || '640x480'}
                  </span>
                  <span className="flex items-center">
                    <Activity className="w-3 h-3 mr-1 text-blue-400" />
                    {cameraFps.toFixed(1)} FPS
                  </span>
                </div>
              )}

              {/* Camera Controls Overlay */}
              <div className="absolute bottom-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={cameraActive ? stopCamera : startCamera}
                  className={`p-3 rounded-lg ${
                    cameraActive
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-emerald-500 hover:bg-emerald-600'
                  } text-white transition-colors shadow-lg`}
                  title={cameraActive ? 'Stop Camera' : 'Start Camera'}
                >
                  {cameraActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Professional Camera Selection Panel */}
            <div className="p-5 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Settings className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Camera Configuration</h3>
                </div>
                <button
                  onClick={() => setShowCameraDetails(!showCameraDetails)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                >
                  <Info className="w-4 h-4 mr-1" />
                  {showCameraDetails ? 'Hide Details' : 'Show Details'}
                </button>
              </div>

              <div className="space-y-4">
                {/* Camera Type Toggle */}
                <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                  <button
                    onClick={() => setShowCustomInput(false)}
                    className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      !showCustomInput
                        ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <MonitorSmartphone className="w-4 h-4 inline mr-2" />
                    Local Cameras
                  </button>
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      showCustomInput
                        ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Network className="w-4 h-4 inline mr-2" />
                    IP Camera
                  </button>
                </div>

                {!showCustomInput ? (
                  /* Local Camera Selection */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Available Cameras
                      </label>
                      <button
                        onClick={scanForCameras}
                        disabled={isScanningCameras}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 disabled:opacity-50 flex items-center"
                      >
                        <RefreshCw className={`w-3 h-3 mr-1 ${isScanningCameras ? 'animate-spin' : ''}`} />
                        {isScanningCameras ? 'Scanning...' : 'Refresh'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {availableCameras.map((camera) => (
                        <button
                          key={camera.index}
                          onClick={() => setSelectedCameraId(camera.index.toString())}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            selectedCameraId === camera.index.toString()
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                              : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white text-left">
                                {camera.name.length > 20 ? camera.name.substring(0, 20) + '...' : camera.name}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-left">
                                {camera.resolution} • {camera.fps.toFixed(1)} FPS
                              </div>
                            </div>
                            {selectedCameraId === camera.index.toString() && (
                              <CheckCircle className="w-5 h-5 text-blue-500" />
                            )}
                          </div>
                          {camera.is_default && (
                            <span className="inline-block mt-2 text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded">
                              Default
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {availableCameras.length === 0 && !isScanningCameras && (
                      <div className="text-center py-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <Webcam className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500 dark:text-gray-400">No cameras detected</p>
                        <button
                          onClick={scanForCameras}
                          className="mt-2 text-blue-500 hover:text-blue-600 text-sm"
                        >
                          Scan again
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* IP Camera Input */
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Camera URL
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={customCameraUrl}
                        onChange={(e) => setCustomCameraUrl(e.target.value)}
                        placeholder="rtsp://192.168.1.100:554/stream"
                        className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Supported formats: RTSP, HTTP, MJPEG streams
                    </p>
                  </div>
                )}

                {/* Camera Details Panel */}
                {showCameraDetails && selectedCamera && !showCustomInput && (
                  <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Camera Details</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Backend:</span>
                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{selectedCamera.backend}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Index:</span>
                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{selectedCamera.index}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Resolution:</span>
                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{selectedCamera.resolution}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Max FPS:</span>
                        <span className="ml-2 text-gray-900 dark:text-white font-medium">{selectedCamera.fps.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Apply Button */}
                <button
                  onClick={changeCamera}
                  disabled={!isConnected || isChangingCamera || isScanningCameras || (showCustomInput && !customCameraUrl.trim())}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 rounded-lg text-white font-medium transition-all shadow-md flex items-center justify-center space-x-2"
                >
                  {isChangingCamera ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Applying Camera...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      <span>Apply Camera Configuration</span>
                    </>
                  )}
                </button>

                {/* Error Message */}
                {cameraError && (
                  <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start space-x-2">
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-red-700 dark:text-red-400 font-medium">Camera Error</p>
                      <p className="text-xs text-red-600 dark:text-red-300 mt-1">{cameraError}</p>
                    </div>
                  </div>
                )}

                {/* Success Message */}
                {cameraActive && !cameraError && (
                  <div className="mt-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm text-emerald-700 dark:text-emerald-400">
                      Camera is active and streaming
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Metrics Grid (Enhanced) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <Activity className="w-5 h-5 text-blue-500" />
                <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                  ANGLE
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(getSafeTorsoAngle())}°</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Torso Angle</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <Zap className="w-5 h-5 text-purple-500" />
                <span className="text-xs font-medium px-2 py-1 bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 rounded-full">
                  VELOCITY
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{getSafeVelocity().toFixed(3)}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Movement</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <LineChart className="w-5 h-5 text-emerald-500" />
                <span className="text-xs font-medium px-2 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full">
                  RATIO
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{getSafeHeightRatio().toFixed(2)}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Height Ratio</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <Cpu className="w-5 h-5 text-amber-500" />
                <span className="text-xs font-medium px-2 py-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full">
                  AI
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(getSafeConfidence())}%</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Confidence</p>
            </div>
          </div>

          {/* Emergency Controls (Enhanced) */}
          <div className="bg-gradient-to-br from-red-50 via-red-50/50 to-orange-50 dark:from-red-900/20 dark:via-red-900/10 dark:to-orange-900/20 rounded-xl border border-red-200 dark:border-red-800 p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Emergency Response</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Immediate action protocols</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => handleEmergencyAction('call')}
                className="p-4 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-xl text-white font-medium flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <Phone className="w-5 h-5" />
                <span>Call Care Taker</span>
              </button>

              <button
                onClick={() => handleEmergencyAction('alert')}
                className="p-4 bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl text-white font-medium flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Alert Caregivers</span>
              </button>

              <button
                onClick={() => handleEmergencyAction('location')}
                className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-xl text-white font-medium flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <Navigation className="w-5 h-5" />
                <span>Share Location</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column - Status & Alerts (Enhanced) */}
        <div className="space-y-6">
          {/* System Status Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span>System Status</span>
              </h2>
              <div className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-1 ${
                systemActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                <div className={`w-2 h-2 rounded-full ${systemActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-500'} mr-1`}></div>
                <span>{systemActive ? 'ACTIVE' : 'INACTIVE'}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Connection</span>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className={`font-medium ${isConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Camera</span>
                <span className={`font-medium flex items-center ${cameraActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {cameraActive ? (
                    <>
                      <Video className="w-4 h-4 mr-1" />
                      Active
                    </>
                  ) : (
                    <>
                      <VideoOff className="w-4 h-4 mr-1" />
                      Inactive
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Camera Source</span>
                <span className="font-medium text-gray-900 dark:text-white flex items-center" title={getSafeCameraSource()}>
                  {getSafeCameraSource().length > 15 ? getSafeCameraSource().substring(0, 12) + '...' : getSafeCameraSource()}
                  {getSafeCameraSource().includes('rtsp') && <Network className="w-3 h-3 ml-1 text-purple-400" />}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Processing FPS</span>
                <span className="font-medium text-gray-900 dark:text-white">{Math.round(getSafeFps())}</span>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Current State</span>
                <span className={`font-medium px-2 py-1 rounded-full ${stateTextColors[fallState]} bg-opacity-10`}>
                  {fallState}
                </span>
              </div>

              <div className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <span className="text-gray-600 dark:text-gray-400">Last Update</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {new Date(getSafeTimestamp()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Alerts Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                <div className="p-1.5 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <span>Recent Alerts</span>
              </h2>
              <span className="text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                {alerts.length} total
              </span>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {alerts.slice(0, 5).map(alert => (
                <div key={alert.id} className={`p-4 rounded-lg ${alertLevelColors[alert.level]} hover:shadow-md transition-shadow`}>
                  <div className="flex items-start space-x-3">
                    <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                      alert.level === 'CRITICAL' ? 'text-red-500' :
                      alert.level === 'WARNING' ? 'text-amber-500' : 'text-emerald-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{alert.message}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {!alert.acknowledged && alert.level === 'CRITICAL' && (
                          <button
                            onClick={() => acknowledgeAlert(alert.id)}
                            className="px-3 py-1 bg-blue-500 hover:bg-blue-600 rounded-lg text-xs text-white transition-colors shadow-sm"
                          >
                            Acknowledge
                          </button>
                        )}
                        {alert.acknowledged && (
                          <span className="flex items-center text-xs text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Acknowledged
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {alerts.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No alerts yet</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">System is running normally</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SMS Alert Modal */}
      {showSmsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {emergencyAction === 'location' ? 'Share Location' : 'Alert Caregivers'}
                </h3>
                <button
                  onClick={() => setShowSmsModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <XCircle className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Numbers <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={smsRecipients}
                    onChange={(e) => setSmsRecipients(e.target.value)}
                    placeholder="+1234567890, +0987654321"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Enter multiple numbers separated by commas
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Message
                  </label>
                  <textarea
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300 flex items-start">
                    <Info className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                    <span>
                      {emergencyAction === 'location'
                        ? 'Location data will be attached to the message automatically.'
                        : 'This will send an emergency alert to all specified caregivers.'}
                    </span>
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={emergencyAction === 'location' ? sendLocationAlert : sendAlertToCaregivers}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all"
                  >
                    Send
                  </button>
                  <button
                    onClick={() => setShowSmsModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Confirmation Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full shadow-2xl border-2 border-red-500 animate-pulse-slow">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                  <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">⚠️ Fall Detected!</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Immediate action required</p>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg mb-6">
                <p className="text-gray-700 dark:text-gray-300">
                  A fall has been detected with <span className="font-bold text-red-600 dark:text-red-400">{Math.round(getSafeConfidence())}% confidence</span>.
                  Would you like to initiate emergency protocols?
                </p>
                {getSafeTorsoAngle() > 0 && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Torso angle: {Math.round(getSafeTorsoAngle())}° • Velocity: {getSafeVelocity().toFixed(3)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    handleEmergencyAction('call');
                    setShowEmergencyModal(false);
                  }}
                  className="p-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition-all transform hover:scale-105"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </button>
                <button
                  onClick={() => {
                    handleEmergencyAction('alert');
                    setShowEmergencyModal(false);
                  }}
                  className="p-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition-all transform hover:scale-105"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Alert All</span>
                </button>
                <button
                  onClick={() => {
                    handleEmergencyAction('location');
                    setShowEmergencyModal(false);
                  }}
                  className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition-all transform hover:scale-105"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Share Location</span>
                </button>
                <button
                  onClick={() => setShowEmergencyModal(false)}
                  className="p-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-medium transition-all"
                >
                  Dismiss
                </button>
              </div>

              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
                This alert will auto-dismiss in 30 seconds if no action is taken
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Auto-dismiss timer for emergency modal.
          FIX: this now lives in its own top-level useEffect instead of being
          invoked conditionally inside JSX (`{showEmergencyModal && (useEffect(...))}`),
          which violates the Rules of Hooks -- calling a hook conditionally,
          and only re-registering it while the modal happens to be open, can
          cause React to desync hook order between renders and throw/behave
          unpredictably (a likely contributor to the UI "freezing" whenever
          an alert fired). */}
      {/* eslint-disable-next-line react-hooks/rules-of-hooks -- see effect below */}

      {/* Add custom CSS for animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes pulseSlow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        .animate-pulse-slow {
          animation: pulseSlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-track {
          background: #374151;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #6b7280;
        }
      `}</style>
    </div>
    </AppLayout>
  );
};

export default VisionGuard;