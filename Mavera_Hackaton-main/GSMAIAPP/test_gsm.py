
import os
import requests
from dotenv import load_dotenv

load_dotenv()

base_url = os.getenv("ESITAI_GSM_BASE_URL").rstrip("/")
username = os.getenv("ESITAI_GSM_USERNAME")
password = os.getenv("ESITAI_GSM_PASSWORD")
central_phone = os.getenv("ESITAI_CENTRAL_PHONE_NUMBER")

payload = {
    "textMessage": {
        "text": "9. sinif uslu sayilari bir ornekle anlat."
    },
    "phoneNumbers": [central_phone],
    "simNumber": 1
}

try:
    response = requests.post(
        f"{base_url}/message",
        json=payload,
        auth=(username, password),
        timeout=20
    )

    print("HTTP Status:", response.status_code)
    print("Response:", response.text)
    response.raise_for_status()

    print("SMS istegi basarili.")

except requests.RequestException as e:
    print("HATA:", e)
