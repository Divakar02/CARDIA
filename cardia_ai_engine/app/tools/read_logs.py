import json
from pathlib import Path
from typing import List, Dict
from app.utils.crypto import read_json_file
from app.utils.logger import log_info


LOG_PATH = Path("app/memory/health_logs.json")


def read_logs() -> List[Dict]:
    data = read_json_file(LOG_PATH)
    if data is None:
        log_info("DATA", f"No logs found or failed to decrypt {LOG_PATH}")
        return []
    log_info("DATA", f"Loaded {len(data)} logs (decrypted).")
    return data
