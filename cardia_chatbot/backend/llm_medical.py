import requests
from config import LM_STUDIO_URL
from utils import extract_json

MEDICAL_PROMPT = """
You are a medical assistant.

Analyze the symptoms and return ONLY JSON:

{
  "probable_condition": "",
  "severity": "LOW | MEDIUM | HIGH",
  "remedy": [],
  "warning": ""
}

No extra text.
"""

def analyze_symptoms(user_message):
    payload = {
        "model": "local-model",
        "messages": [
            {"role": "system", "content": MEDICAL_PROMPT},
            {"role": "user", "content": user_message}
        ],
        "temperature": 0.2,
        "max_tokens": 300
    }

    res = requests.post(LM_STUDIO_URL, json=payload)
    text = res.json()["choices"][0]["message"]["content"]
    return extract_json(text)
