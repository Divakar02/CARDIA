import json
from pathlib import Path
from datetime import datetime
from app.utils.crypto import read_json_file, write_json_file
from app.utils.logger import log_info

HISTORY_PATH = Path("app/memory/care_plan_history.json")

def update_history(response: dict, simulated_date: str | None = None):
    HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)

    history = read_json_file(HISTORY_PATH) or {}

    date_key = simulated_date or datetime.now().date().isoformat()

    history[date_key] = {
        "risk_level": response["risk"]["risk_level"],
        "summary": response["risk"]["reason"],
        "care_plan": response["care_plan"],
        "explanation": response["explanation"],
        "created_at": datetime.now().isoformat()
    }

    write_json_file(history, HISTORY_PATH)
    log_info("DATA", f"Care plan history encrypted to {HISTORY_PATH}")
