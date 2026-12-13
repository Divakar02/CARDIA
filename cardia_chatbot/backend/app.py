from flask import Flask, request, jsonify

from llm_intent import detect_intent
from llm_medical import analyze_symptoms
from intents import *
from actions import send_sms, make_call, send_email
from config import *
from state import user_state

app = Flask(__name__)

@app.route("/chat", methods=["POST"])
def chat():
    user_text = request.json.get("message", "")

    # Doctor appointment flow
    if user_state["awaiting_symptoms"]:
        send_email(
            DOCTOR_EMAIL,
            "Doctor Appointment Request",
            f"Patient symptoms:\n{user_text}"
        )
        user_state["awaiting_symptoms"] = False
        return jsonify({"reply": "Appointment request sent to doctor."})

    intent_data = detect_intent(user_text)
    intent = intent_data.get("intent")

    # Fallback safety net
    text = user_text.lower()
    if not intent:
        if "chest" in text or "breathing" in text:
            intent = ALERT_AMBULANCE
        elif "hospital" in text:
            intent = SHOW_NEARBY_HOSPITALS
        elif "alert" in text:
            intent = SEND_ALERT_CARETAKER
        else:
            intent = MEDICAL_SYMPTOM_ANALYSIS

    # ---- ACTION INTENTS ----

    if intent == SEND_ALERT_CARETAKER:
        send_sms(
            CARETAKER_NUMBER,
            "🚨 EMERGENCY ALERT 🚨 Patient needs immediate help."
        )
        return jsonify({"reply": "Alert sent to caretaker."})

    if intent == ALERT_AMBULANCE:
        make_call(AMBULANCE_NUMBER)
        return jsonify({"reply": "Calling ambulance now."})

    if intent == BOOK_DOCTOR_APPOINTMENT:
        user_state["awaiting_symptoms"] = True
        return jsonify({"reply": "Please describe your symptoms."})

    if intent == SHOW_NEARBY_HOSPITALS:
        return jsonify({
            "reply": "Showing nearby hospitals.",
            "action": "OPEN_MAPS"
        })

    # ---- MEDICAL ASSISTANT ----

    if intent == MEDICAL_SYMPTOM_ANALYSIS:
        medical = analyze_symptoms(user_text)

        if medical.get("severity") == "HIGH":
            make_call(AMBULANCE_NUMBER)
            send_sms(
                CARETAKER_NUMBER,
                "🚨 Critical condition detected. Immediate help required."
            )

        return jsonify({
            "reply": {
                "condition": medical.get("probable_condition"),
                "severity": medical.get("severity"),
                "remedy": medical.get("remedy"),
                "warning": medical.get("warning"),
                "disclaimer": "AI-assisted guidance only. Consult a doctor."
            }
        })

    return jsonify({"reply": "Unable to process request."})

if __name__ == "__main__":
    app.run(debug=True)
