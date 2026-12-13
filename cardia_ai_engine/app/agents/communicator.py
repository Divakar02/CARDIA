from typing import Dict
from app.llm.lm_studio_client import LMStudioClient
from app.utils.logger import log_ai


class CommunicationAgent:
    def __init__(self, llm: LMStudioClient | None = None):
        self.llm = llm

    def explain(self, risk: Dict, care_plan: Dict) -> str:
        if not self.llm:
            return self.fallback_explanation(risk, care_plan)

        try:
            messages = [
                {
                    "role": "system",
                    "content": (
                        "You explain healthcare information clearly. "
                        "You do NOT diagnose or prescribe. "
                        "Be reassuring and structured."
                    )
                },
                {
                    "role": "user",
                    "content": (
                        f"Risk Level: {risk['risk_level']}\n"
                        f"Reason: {risk['reason']}\n\n"
                        f"Daily Tasks: {care_plan['daily_tasks']}\n"
                        f"Thresholds: {care_plan['thresholds']}\n"
                        f"Review Date: {care_plan['review_date']}\n\n"
                        "Explain this to a patient in short paragraphs."
                    )
                }
            ]

            log_ai("COMMUNICATOR", "Sending redacted explanation prompt to LLM")
            return self.llm.chat(messages).strip()

        except Exception:
            return self.fallback_explanation(risk, care_plan)

    def fallback_explanation(self, risk: Dict, care_plan: Dict) -> str:
        return (
            f"Based on recent health data, the system identified a "
            f"{risk['risk_level'].lower()} risk pattern. "
            f"This is not a medical diagnosis.\n\n"
            f"A routine care plan is suggested to support healthy habits. "
            f"Regular review is advised around {care_plan['review_date']}. "
            f"Consult a healthcare professional if symptoms worsen."
        )
