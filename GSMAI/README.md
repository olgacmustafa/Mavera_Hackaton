# EşitAI — P0 MVP

İnternet erişimi olmayan öğrencinin SMS ile Türkçe yapay zekâ öğretmenine soru sorup kısa yanıt almasını sağlayan FastAPI backend.

## Mimari

`Android SMS Gateway → POST /webhooks/sms → SQLite + Gemini → POST /message → öğrenci`

Gateway entegrasyonu `android-sms-gateway` resmi README’sindeki güncel API sözleşmesine göre yapılmıştır: gelen olay `sms:received`; gönderim `POST /message`; webhook kaydı `POST /webhooks`.

## Kurulum (Windows PowerShell)

```powershell
cd 'C:\Users\Onur Fidan\OneDrive\Desktop\GSMAI'
if (!(Test-Path .venv)) { py -3.12 -m venv .venv }
& .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

`.env` içinde `GEMINI_API_KEY`, gateway kullanıcı adı/şifresi ve `WEBHOOK_SECRET` değerlerini doldurun. Gemini anahtarı [Google AI Studio](https://aistudio.google.com/apikey) üzerinden alınır.

## Çalıştırma

```powershell
& .\.venv\Scripts\Activate.ps1
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Gateway telefonunda Local Server’ı açın, kullanıcı adı/şifreyi `.env` ile eşleştirin. Gateway telefonunun `POST /webhooks` API’sine bir kez webhook kaydedin:

```powershell
curl.exe -u 'GATEWAY_USER:GATEWAY_PASSWORD' `
  -H 'Content-Type: application/json' `
  -d '{"id":"esitai-sms","url":"https://PUBLIC_HOST/webhooks/sms?token=WEBHOOK_SECRET","event":"sms:received"}' `
  'http://GATEWAY_IP:8080/webhooks'
```

Gateway webhook isteğine özel header eklemediği için MVP shared-secret’i URL’deki `token` query parametresiyle doğrular; header (`X-EsiAI-Webhook-Secret`) da desteklenir. Üretimde HTTPS kullanın ve token’ı yalnızca gizli webhook URL’sinde tutun.

## Test

```powershell
& .\.venv\Scripts\Activate.ps1
pytest -q
```

Testler gerçek Gemini veya gerçek telefon kullanmaz; health, kimlik doğrulama ve idempotency davranışını doğrular. Gerçek uçtan uca SMS testi için geçerli API anahtarı, gateway credentials, public HTTPS webhook URL’si ve SIM kart gerekir.

## Notlar

- SMS yanıtı `MAX_SMS_CHARS` ile kısaltılır.
- Aynı gateway event ID’si ikinci kez işlenmez.
- Telefon numarası öğrenci kimliği olarak SQLite’ta tutulur; konuşma geçmişi de saklanır.
- `grade_level` altyapısı hazırdır; P1 web arayüzü/öğrenci profil endpoint’i eklenebilir.
