from typing import Dict


class HeartbeatMonitor:
    """
    Deterministic real-time heartbeat checker.
    No AI. No history. No diagnosis.
    """

    SAFE_MAX = 100
    WARNING_MAX = 110

    def check(self, heart_rate: int) -> Dict:
        if heart_rate <= self.SAFE_MAX:
            return {
                "status": "OK",
                "level": "LOW",
                "reason": "Heart rate is within normal range",
                "gsm_alert": False
            }

        if heart_rate <= self.WARNING_MAX:
            return {
                "status": "WARNING",
                "level": "MEDIUM",
                "reason": "Heart rate slightly elevated",
                "gsm_alert": False
            }

        return {
            "status": "ALERT",
            "level": "HIGH",
            "reason": "Heart rate exceeds safe threshold",
            "gsm_alert": True
        }
