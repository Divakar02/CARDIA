import json
from pathlib import Path
from typing import Dict, List
from app.utils.crypto import read_json_file, write_json_file
from app.utils.logger import log_info


LOG_PATH = Path("app/memory/health_logs.json")


def append_log(entry: Dict) -> None:
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)

    logs: List[Dict] = read_json_file(LOG_PATH) or []

    logs.append(entry)

    write_json_file(logs, LOG_PATH)
    log_info("DATA", f"Appended log entry and encrypted {LOG_PATH}")
