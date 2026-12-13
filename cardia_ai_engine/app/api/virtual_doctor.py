from fastapi import APIRouter, Request
from app.llm.lm_studio_client import LMStudioClient

router = APIRouter(prefix="/virtual-doctor", tags=["Virtual Doctor"])

llm = LMStudioClient(model="microsoft/phi-4-mini-reasoning")


@router.post("/chat")
def virtual_doctor_chat(request: dict):
    """
    Stateless virtual doctor chat endpoint.
    Accepts a single user message and responds with structured medical guidance.
    """

    user_message = request.get("message", "").strip()

    if not user_message:
        return {
            "reply": "Please describe your symptoms so I can assist you."
        }

    # ✅ SYSTEM PROMPT MUST BE A DICT
    system_message = {
        "role": "system",
        "content": (
            "You are a calm, professional medical assistant.\n"
            "Follow clinical best practices.\n"
            "DO NOT diagnose.\n"
            "DO NOT mention internal reasoning.\n\n"
            "Response format:\n"
            "Symptoms:\n"
            "- ...\n\n"
            "Follow-up Questions:\n"
            "- ...\n\n"
            "Guidance:\n"
            "- ...\n\n"
            "Urgency:\n"
            "- Low / Moderate / Seek Medical Care"
        )
    }

    user_msg = {
        "role": "user",
        "content": user_message
    }

    messages = [system_message, user_msg]

    response_text = llm.chat(
        messages=messages,
        temperature=0.3
    )

    return {
        "reply": response_text
    }
