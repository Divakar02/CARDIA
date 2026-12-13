def send_gsm_alert(message: str) -> bool:
    """
    Simulates GSM alert for offline environments.
    In real systems this would interface with a GSM module.
    """
    print(f"[GSM ALERT SENT] {message}")
    return True
