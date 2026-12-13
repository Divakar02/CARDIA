from fastapi import APIRouter, HTTPException
from app.deterministic.heartbeat_monitor import HeartbeatMonitor
from app.deterministic.gsm_simulator import send_gsm_alert

router = APIRouter()

monitor = HeartbeatMonitor()


@router.post("/heartbeat/check")
def check_heartbeat(payload: dict):
    if "heart_rate" not in payload:
        raise HTTPException(status_code=400, detail="heart_rate is required")

    heart_rate = payload["heart_rate"]

    if not isinstance(heart_rate, int):
        raise HTTPException(status_code=400, detail="heart_rate must be an integer")

    result = monitor.check(heart_rate)

    gsm_sent = False
    if result["gsm_alert"]:
        gsm_sent = send_gsm_alert(
            f"High heart rate detected: {heart_rate} bpm"
        )

    return {
        "status": result["status"],
        "level": result["level"],
        "reason": result["reason"],
        "gsm_alert_sent": gsm_sent
    }
