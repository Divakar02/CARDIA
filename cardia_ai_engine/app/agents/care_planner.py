from typing import Dict, List
from app.llm.lm_studio_client import LMStudioClient
from app.utils.logger import log_info, log_ai


class CarePlannerAgent:
    """
    Generates a structured care plan based on evaluated risk level.
    Deterministic logic FIRST, AI only refines wording.
    """

    def __init__(self, llm: LMStudioClient):
        self.llm = llm

    # ==========================================================
    # PRIMARY ENTRY
    # ==========================================================

    def generate_plan(self, risk: Dict) -> Dict:
        risk_level = risk["risk_level"]

        log_info("CARE_PLANNER", f"Creating plan for {risk_level} risk")

        base_plan = self._deterministic_plan(risk_level)

        try:
            prompt = self._build_prompt(risk_level, base_plan)

            log_ai("CARE_PLANNER", "Sending redacted prompt to LLM")
            ai_notes = self.llm.chat(
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a clinical care planning assistant.\n"
                            "DO NOT diagnose.\n"
                            "DO NOT add new medical advice.\n"
                            "ONLY rephrase for clarity.\n"
                            "Return bullet points only."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.2,
            )

            log_ai("CARE_PLANNER", "AI wording generated successfully")

        except Exception as e:
            log_info("CARE_PLANNER", f"AI failed, using deterministic plan. Reason: {e}")
            ai_notes = "Standard care plan applied based on current risk level."

        return {
            "daily_tasks": base_plan["daily_tasks"],
            "thresholds": base_plan["thresholds"],
            "review_date": base_plan["review_date"],
            "ai_notes": ai_notes,
        }

    # ==========================================================
    # FALLBACK (USED BY ORCHESTRATOR)
    # ==========================================================

    def fallback_plan(self, risk: Dict) -> Dict:
        """
        Absolute-safe fallback. NO AI involved.
        """
        risk_level = risk["risk_level"]

        log_info("CARE_PLANNER", f"Fallback plan used for {risk_level} risk")

        plan = self._deterministic_plan(risk_level)

        return {
            "daily_tasks": plan["daily_tasks"],
            "thresholds": plan["thresholds"],
            "review_date": plan["review_date"],
            "ai_notes": "Fallback deterministic care plan applied.",
        }

    # ==========================================================
    # DETERMINISTIC SOURCE OF TRUTH
    # ==========================================================

    def _deterministic_plan(self, risk_level: str) -> Dict:
        if risk_level == "LOW":
            return {
                "daily_tasks": [
                    "Maintain regular meal timings",
                    "Stay hydrated throughout the day",
                    "Engage in light physical activity if comfortable",
                    "Record heart rate once daily",
                ],
                "thresholds": {
                    "heart_rate": "< 100 bpm",
                    "blood_pressure": "< 130 / 85 mmHg",
                    "glucose": "< 120 mg/dL",
                },
                "review_date": "Review in 30 days",
            }

        if risk_level == "MEDIUM":
            return {
                "daily_tasks": [
                    "Record heart rate twice daily",
                    "Reduce salt intake in meals",
                    "Walk at least 5,000–6,000 steps daily",
                    "Monitor blood pressure once daily",
                ],
                "thresholds": {
                    "heart_rate": "< 105 bpm",
                    "blood_pressure": "< 140 / 90 mmHg",
                    "glucose": "< 150 mg/dL",
                },
                "review_date": "Review in 14 days",
            }

        # HIGH risk
        return {
            "daily_tasks": [
                "Record heart rate twice daily",
                "Monitor blood pressure morning and evening",
                "Avoid strenuous physical activity",
                "Ensure adequate rest and hydration",
                "Contact clinician if symptoms worsen",
            ],
            "thresholds": {
                "heart_rate": "< 110 bpm",
                "blood_pressure": "< 160 / 100 mmHg",
                "glucose": "< 180 mg/dL",
            },
            "review_date": "Review in 7 days",
        }

    # ==========================================================
    # PROMPT BUILDER
    # ==========================================================

    def _build_prompt(self, risk_level: str, plan: Dict) -> str:
        return f"""
Risk Level: {risk_level}

Daily Tasks:
{self._format_list(plan["daily_tasks"])}

Thresholds:
{self._format_dict(plan["thresholds"])}

Review Timeline:
{plan["review_date"]}

Rephrase this clearly for a patient-facing care plan.
Do NOT add or remove tasks.
"""

    @staticmethod
    def _format_list(items: List[str]) -> str:
        return "\n".join(f"- {i}" for i in items)

    @staticmethod
    def _format_dict(d: Dict) -> str:
        return "\n".join(f"- {k.replace('_', ' ').title()}: {v}" for k, v in d.items())
