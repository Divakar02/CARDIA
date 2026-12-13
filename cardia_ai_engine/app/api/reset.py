# app/api/simulate.py

from pathlib import Path
import json
from fastapi import APIRouter

router = APIRouter()
LOG_PATH = Path("app/memory/health_logs.json")

@router.post("/simulate/reset")
def reset_logs():
    with open(LOG_PATH, "w") as f:
        json.dump([], f)
    return {"message": "Health logs cleared"}
