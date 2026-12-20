
import os
import requests
from dotenv import load_dotenv

load_dotenv()

base_url = os.getenv("ESITAI_GSM_BASE_URL").rstrip("/")
username = os.getenv("ESITAI_GSM_USERNAME")
password = os.getenv("ESITAI_GSM_PASSWORD")

payload = {
    "id": "esitai-client-sms",
    "url": "https://bff6-176-239-196-15.ngrok-free.app/webhooks/sms",
    "event": "sms:received"
}

try:
    response = requests.post(
        f"{base_url}/webhooks",
        auth=(username, password),
        json=payload,
        timeout=15
    )

    print("URL:", f"{base_url}/webhooks")
    print("HTTP Status:", response.status_code)
    print("Response:", response.text)

except requests.RequestException as e:
    print("HATA:", e)
