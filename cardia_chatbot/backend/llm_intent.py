import requests
from config import LM_STUDIO_URL
from utils import extract_json

INTENT_PROMPT = """
You are an intent classifier.

Classify the user message into ONE of these intents:

SEND_ALERT_CARETAKER
ALERT_AMBULANCE
BOOK_DOCTOR_APPOINTMENT
SHOW_NEARBY_HOSPITALS
MEDICAL_SYMPTOM_ANALYSIS

Return ONLY this JSON:
{
  "intent": "INTENT_NAME"
}

No explanation. No extra text.
"""

def detect_intent(user_message):
    payload = {
        "model": "local-model",
        "messages": [
            {"role": "system", "content": INTENT_PROMPT},
            {"role": "user", "content": user_message}
        ],
        "temperature": 0,
        "max_tokens": 80
    }

    res = requests.post(LM_STUDIO_URL, json=payload)
    text = res.json()["choices"][0]["message"]["content"]
    return extract_json(text)
