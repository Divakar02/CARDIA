import json
from fastapi import APIRouter, Query
from pathlib import Path

router = APIRouter()
HISTORY_PATH = Path("backend/memory/care_plan_history.json")


@router.get("/care-history")
def get_care_history():
    if not HISTORY_PATH.exists():
        return {}

    return json.loads(HISTORY_PATH.read_text())


@router.get("/care-history/compare")
def compare_care_plans(
    date1: str = Query(...),
    date2: str = Query(...)
):
    if not HISTORY_PATH.exists():
        return {}

    data = json.loads(HISTORY_PATH.read_text())
    return {
        date1: data.get(date1),
        date2: data.get(date2),
    }
