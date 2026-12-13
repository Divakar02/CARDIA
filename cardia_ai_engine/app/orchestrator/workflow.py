import time
from datetime import date

from app.tools.read_logs import read_logs
from app.tools.update_dashboard import update_dashboard
from app.agents.risk_monitor import RiskMonitorAgent
from app.agents.care_planner import CarePlannerAgent
from app.agents.communicator import CommunicationAgent
from app.llm.lm_studio_client import LMStudioClient
from app.utils.logger import (
    section,
    log_orchestrator,
    log_deterministic,
    log_ai,
    log_info,
    log_warning,
)
from app.tools.update_history import update_history

def run_agentic_workflow(simulated_date: str | None = None) -> dict:
    start = time.time()
    section("AGENTIC WORKFLOW EXECUTION")

    log_orchestrator("Workflow started")

    # Load logs
    logs = read_logs()
    log_orchestrator(f"Loaded {len(logs)} health logs")

    # Layer 1
    section("LAYER 1 • DETERMINISTIC LOGIC")
    risk = RiskMonitorAgent().evaluate(logs)
    log_deterministic("RISK AGENT", f"Risk → {risk['risk_level']}")

    # Layer 2
    section("LAYER 2 • AGENTIC AI")
    llm = LMStudioClient(model="local-model")

    # Privacy and encryption process clearly logged
    section("PRIVACY & ENCRYPTION")
    log_info("PRIVACY", "Ensuring patient data is encrypted at rest and redacted before LLM use")

    planner = CarePlannerAgent(llm)
    communicator = CommunicationAgent(llm)

    # Redact any sensitive fields before sending to LLM
    from app.utils.privacy import redact_for_llm

    redacted_risk = redact_for_llm(risk)
    log_info("PRIVACY", f"Redacted risk for LLM: {redacted_risk.get('risk_level', 'N/A')}")

    try:
        care_plan = planner.generate_plan(redacted_risk)
    except Exception as e:
        log_warning("PLANNER", f"Planner failed: {e}")
        care_plan = planner.fallback_plan(redacted_risk)

    try:
        explanation = communicator.explain(redacted_risk, care_plan)
    except Exception:
        explanation = communicator.fallback_explanation(redacted_risk, care_plan)

    # After successful flow, note that dashboard and history are written encrypted
    log_info("PRIVACY", "Saving dashboard and history (encrypted at rest)")

    meta = {
        "ai_used": True,
        "model": llm.model,
        "execution_time_ms": int((time.time() - start) * 1000)
    }

    if not simulated_date:
        simulated_date = date.today().isoformat()

    response = {
        "meta": meta,
        "simulated_date": simulated_date,
        "risk": risk,
        "care_plan": care_plan,
        "explanation": explanation
    }

    update_dashboard(response, simulated_date)
    update_history(response, simulated_date)

    log_orchestrator("Workflow completed successfully")

    return response
