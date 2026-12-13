import json
from pathlib import Path
from app.utils.crypto import write_json_file
from app.utils.logger import log_info

DASHBOARD_PATH = Path("app/memory/dashboard_cache.json")

def update_dashboard(response: dict, simulated_date: str):
    DASHBOARD_PATH.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "meta": response["meta"],
        "simulated_date": simulated_date,
        "risk": response["risk"],
        "care_plan": response["care_plan"],
        "explanation": response["explanation"],
    }

    # 🔥 ALWAYS OVERWRITE (encrypted at rest)
    write_json_file(payload, DASHBOARD_PATH)
    log_info("DATA", f"Dashboard cache encrypted to {DASHBOARD_PATH}")
