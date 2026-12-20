# EşitAI Client

EşitAI, internet erişimi sınırlı MEB öğrencileri için Türkçe masaüstü eğitim istemcisinin MVP'sidir.

## Mevcut durum

- CustomTkinter masaüstü arayüzü: Ana Sayfa, AI Öğretmen ve Ayarlar.
- Sohbet geçmişi ve çevrimdışı istek kuyruğu için yerel SQLite.
- Backend erişimi için gerçek `/health` kontrolü ve `/chat` istemcisi.
- `/chat` 404 döndürdüğünde bu durum kullanıcıya açıkça bildirilir; istemci sahte AI cevabı üretmez.
- GSM adaptörü yapılandırılabilir, ancak öğrenci telefonundaki SMSGate Local Server sözleşmesi doğrulanana kadar deneysel durumdadır.

## Kurulum

```powershell
cd 'C:\Users\Onur Fidan\OneDrive\Desktop\GSMAIAPP'
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
& .\.venv\Scripts\python.exe -m pytest -q
& .\.venv\Scripts\python.exe main.py
```

Backend adresini ve öğrenci telefonunu `.env` içinde ayarlayın. API anahtarlarını kaynak koda koymayın.

## Backend entegrasyon notu

İncelenen mevcut backend şu anda `/health` ve `/webhooks/sms` endpoint'lerini sunuyor; istemcinin internet sohbeti için beklediği `/chat` endpoint'i mevcut değil. Bu nedenle istemci entegrasyon kodu hazırdır, fakat gerçek internet sohbeti backend'e `/chat` eklenmeden çalışmaz. Merkezi SMS webhook altyapısı istemci tarafından değiştirilmez.
