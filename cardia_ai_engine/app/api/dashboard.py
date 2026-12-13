from fastapi import APIRouter
from pathlib import Path
from app.utils.crypto import read_json_file
from app.utils.logger import log_info, log_warning

router = APIRouter()

DASHBOARD_PATH = Path("app/memory/dashboard_cache.json")

@router.get("/dashboard")
def get_dashboard():
    data = read_json_file(DASHBOARD_PATH)
    if data is None:
        log_warning("DATA", f"Failed to read or decrypt {DASHBOARD_PATH}")
        return {
            "message": "Dashboard unavailable or not initialized",
            "data": {}
        }

    log_info("DATA", f"Served dashboard (decrypted) from {DASHBOARD_PATH}")
    return data
