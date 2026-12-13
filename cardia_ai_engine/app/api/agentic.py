import time
from fastapi import APIRouter, Body
from typing import Optional, Dict, Any

from app.orchestrator.workflow import run_agentic_workflow

router = APIRouter()


@router.post("/run-agentic-flow")
def run_agentic_flow(
    payload: Optional[Dict[str, Any]] = Body(default=None)
):
    """
    Triggers CARDIA agentic workflow.
    Accepts optional payload:
    {
      "simulated_date": "YYYY-MM-DD"
    }
    """

    start_time = time.time()

    simulated_date = None
    if payload:
        simulated_date = payload.get("simulated_date")

    result = run_agentic_workflow(simulated_date)

    execution_time_ms = int((time.time() - start_time) * 1000)
    result["meta"]["execution_time_ms"] = execution_time_ms

    return result
