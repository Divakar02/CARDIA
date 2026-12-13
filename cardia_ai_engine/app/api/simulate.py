from fastapi import APIRouter, HTTPException
from app.deterministic.synthetic_generator import SyntheticHealthDataGenerator
from app.tools.append_log import append_log
from app.utils.logger import log_deterministic

router = APIRouter()
generator = SyntheticHealthDataGenerator()


 
 
@router.post("/simulate/log")
def simulate_log(payload: dict):
    scenario = payload.get("scenario")

    log_deterministic("SIMULATOR", f"Received request to simulate {scenario} risk data")

    entry = generator.generate(scenario)
    append_log(entry)

    log_deterministic("SIMULATOR", f"Synthetic log appended for scenario={scenario}")

    return {
        "message": "Synthetic log added",
        "scenario": scenario,
        "entry": entry
    }
