import requests
from config import LM_STUDIO_URL
from utils import extract_json

SYSTEM_PROMPT = """
You are an AI medical assistant and emergency agent.

Tasks:
1. Detect user intent
2. Analyze symptoms if present
3. Escalate emergencies

Possible intents:
- SEND_ALERT_CARETAKER
- ALERT_AMBULANCE
- BOOK_DOCTOR_APPOINTMENT
- SHOW_NEARBY_HOSPITALS
- MEDICAL_SYMPTOM_ANALYSIS

If symptoms exist, include:
probable_condition
severity (LOW, MEDIUM, HIGH)
remedy (list)
warning

Return ONLY valid JSON.
No extra text.
"""

def call_llm(user_message):
    payload = {
        "model": "local-model",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message}
        ],
        "temperature": 0.2,
        "max_tokens": 500
    }

    response = requests.post(LM_STUDIO_URL, json=payload)
    content = response.json()["choices"][0]["message"]["content"]

    return extract_json(content)
