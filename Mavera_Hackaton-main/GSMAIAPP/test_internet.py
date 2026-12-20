
import requests
from config import settings

url = settings.api_url.strip().rstrip("/") + "/chat"

print("API URL:", url)

try:
    response = requests.post(
        url,
        headers={
            "X-API-Key": settings.api_key,
            "Content-Type": "application/json"
        },
        json={
            "phone_number": settings.phone_number,
            "message": "2 üzeri 3 kaçtır?"
        },
        timeout=60
    )

    print("HTTP Status:", response.status_code)
    print("Response:", response.text)

except Exception as e:
    print("Hata türü:", type(e).__name__)
    print("Hata:", str(e))
