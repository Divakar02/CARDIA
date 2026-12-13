import requests
from config import BASE_API_URL

def send_sms(to, message):
    requests.post(
        f"{BASE_API_URL}/send-sms",
        json={"to": to, "message": message}
    )

def make_call(to):
    requests.post(
        f"{BASE_API_URL}/make-call",
        json={"to": to}
    )

def send_email(to, subject, body):
    # Replace with real email API later
    print("EMAIL SENT")
    print("To:", to)
    print("Subject:", subject)
    print(body)
