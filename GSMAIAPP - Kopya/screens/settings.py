from __future__ import annotations

import threading

import customtkinter as ctk

from config import Settings, apply_settings, save_settings


class LegacySettingsScreen(ctk.CTkFrame):
    def __init__(self, master, settings, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        ctk.CTkLabel(self, text="Ayarlar", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w", pady=(0, 18))
        for label, value in (("Öğrenci adı", settings.student_name), ("Sınıf seviyesi", settings.grade_level), ("Merkezi sunucu", settings.api_url), ("Telefon numarası", settings.phone_number or "Ayarlanmadı")):
            ctk.CTkLabel(self, text=label, text_color="#64748B").pack(anchor="w", pady=(8, 2))
            ctk.CTkEntry(self, placeholder_text=value).pack(fill="x", pady=(0, 4))
        ctk.CTkLabel(self, text="Not: API anahtarları kaynak koda yazılmaz; .env dosyasından okunur.", text_color="#B45309", wraplength=600, justify="left").pack(anchor="w", pady=(18, 0))
class LegacySettingsScreen2(ctk.CTkFrame):
    def __init__(self, master, settings: Settings, connection_manager, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        self.settings = settings
        self.connection_manager = connection_manager
        self.fields: dict[str, ctk.CTkEntry] = {}
        self.status_label: ctk.CTkLabel | None = None
        self._build()

    def _build(self) -> None:
        ctk.CTkLabel(self, text="Ayarlar", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w", pady=(0, 4))
        ctk.CTkLabel(self, text="Bağlantı ve öğrenci bilgilerini güncel tut.", text_color="#64748B").pack(anchor="w", pady=(0, 14))
        form = ctk.CTkFrame(self, fg_color="transparent")
        form.pack(fill="x")
        form.grid_columnconfigure(1, weight=1)
        values = (("ESITAI_STUDENT_NAME", "Öğrenci adı", self.settings.student_name, "normal"), ("ESITAI_GRADE_LEVEL", "Sınıf seviyesi", self.settings.grade_level, "normal"), ("ESITAI_PHONE_NUMBER", "Öğrenci telefonu", self.settings.phone_number, "normal"), ("ESITAI_API_URL", "Merkezi sunucu URL", self.settings.api_url, "normal"), ("ESITAI_API_KEY", "API anahtarı", self.settings.api_key, "password"), ("ESITAI_GSM_BASE_URL", "Öğrenci GSM sunucusu", self.settings.gsm_base_url, "normal"), ("ESITAI_GSM_USERNAME", "GSM kullanıcı adı", self.settings.gsm_username, "normal"), ("ESITAI_GSM_PASSWORD", "GSM şifresi", self.settings.gsm_password, "password"))
        for row, (key, label, value, mode) in enumerate(values):
            ctk.CTkLabel(form, text=label, text_color="#475569").grid(row=row, column=0, sticky="w", padx=(0, 16), pady=5)
            entry = ctk.CTkEntry(form, show="•" if mode == "password" else "")
            entry.insert(0, value)
            entry.grid(row=row, column=1, sticky="ew", pady=5)
            self.fields[key] = entry
        actions = ctk.CTkFrame(self, fg_color="transparent")
        actions.pack(fill="x", pady=(18, 0))
        ctk.CTkButton(actions, text="Ayarları Kaydet", command=self.save).pack(side="left")
        self.test_button = ctk.CTkButton(actions, text="Merkezi bağlantıyı test et", command=self.test_connection, fg_color="#0F766E", hover_color="#115E59")
        self.test_button.pack(side="left", padx=10)
        self.status_label = ctk.CTkLabel(actions, text="Bağlantı durumu kontrol edilmedi.", text_color="#64748B")
        self.status_label.pack(side="left", padx=4)
        ctk.CTkLabel(self, text="API anahtarı ve GSM şifresi yalnızca yerel .env yapılandırmasına kaydedilir; loglanmaz.", text_color="#B45309", wraplength=680, justify="left").pack(anchor="w", pady=(18, 0))

    def _values(self) -> dict[str, str]:
        values = {key: entry.get().strip() for key, entry in self.fields.items()}
        values["ESITAI_DATABASE_PATH"] = str(self.settings.database_path)
        values["ESITAI_REQUEST_TIMEOUT"] = str(self.settings.request_timeout)
        return values

    def save(self) -> None:
        values = self._values()
        if not values["ESITAI_API_URL"]:
            self._set_status("Merkezi sunucu URL boş bırakılamaz.", "#B91C1C")
            return
        try:
            apply_settings(values)
            save_settings(values)
            self.connection_manager.update_settings(self.settings)
            self._set_status("Ayarlar kaydedildi.", "#047857")
        except ValueError:
            self._set_status("İstek zaman aşımı geçerli bir sayı olmalı.", "#B91C1C")

    def test_connection(self) -> None:
        self.save()
        self.test_button.configure(state="disabled", text="Kontrol ediliyor…")
        self._set_status("/health kontrol ediliyor…", "#2563EB")
        threading.Thread(target=self._health_worker, daemon=True).start()

    def _health_worker(self) -> None:
        try:
            healthy = self.connection_manager.internet.health()
            message = "Merkezi sunucu bağlı (/health: ok)." if healthy else "Sunucu yanıt verdi ancak sağlık durumu uygun değil."
            color = "#047857" if healthy else "#B45309"
        except Exception:
            message = "Merkezi sunucuya ulaşılamadı."
            color = "#B91C1C"
        self.after(0, lambda: self._finish_health(message, color))

    def _finish_health(self, message: str, color: str) -> None:
        self.test_button.configure(state="normal", text="Merkezi bağlantıyı test et")
        self._set_status(message, color)

    def _set_status(self, message: str, color: str) -> None:
        if self.status_label is not None:
            self.status_label.configure(text=message, text_color=color)
class SettingsScreen(ctk.CTkFrame):
    def __init__(self, master, settings: Settings, connection_manager, receiver, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        self.settings = settings
        self.connection_manager = connection_manager
        self.receiver = receiver
        self.fields: dict[str, ctk.CTkEntry] = {}
        self.status_label: ctk.CTkLabel | None = None
        self._build()

    def _build(self) -> None:
        ctk.CTkLabel(self, text="Ayarlar", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w", pady=(0, 4))
        ctk.CTkLabel(self, text="Bağlantı ve SMS alıcı ayarlarını yönet.", text_color="#64748B").pack(anchor="w", pady=(0, 10))
        form = ctk.CTkScrollableFrame(self, fg_color="transparent")
        form.pack(fill="both", expand=True)
        form.grid_columnconfigure(1, weight=1)
        values = (
            ("ESITAI_STUDENT_NAME", "Öğrenci adı", self.settings.student_name, "normal"),
            ("ESITAI_GRADE_LEVEL", "Sınıf seviyesi", self.settings.grade_level, "normal"),
            ("ESITAI_PHONE_NUMBER", "Öğrenci telefon numarası", self.settings.phone_number, "normal"),
            ("ESITAI_CENTRAL_PHONE_NUMBER", "Merkezi telefon numarası", self.settings.central_phone_number, "normal"),
            ("ESITAI_API_URL", "Merkezi backend URL", self.settings.api_url, "normal"),
            ("ESITAI_API_KEY", "API anahtarı", self.settings.api_key, "password"),
            ("ESITAI_GSM_BASE_URL", "Öğrenci SMSGate Local Server URL", self.settings.gsm_base_url, "normal"),
            ("ESITAI_GSM_USERNAME", "SMSGate kullanıcı adı", self.settings.gsm_username, "normal"),
            ("ESITAI_GSM_PASSWORD", "SMSGate şifresi", self.settings.gsm_password, "password"),
            ("ESITAI_LOCAL_WEBHOOK_IP", "Yerel webhook IP adresi", self.settings.local_webhook_ip, "normal"),
            ("ESITAI_LOCAL_WEBHOOK_PORT", "Yerel webhook portu", str(self.settings.local_webhook_port), "normal"),
            ("ESITAI_REQUEST_TIMEOUT", "İstek zaman aşımı (saniye)", str(self.settings.request_timeout), "normal"),
        )
        for row, (key, label, value, mode) in enumerate(values):
            ctk.CTkLabel(form, text=label, text_color="#475569").grid(row=row, column=0, sticky="w", padx=(0, 16), pady=5)
            entry = ctk.CTkEntry(form, show="•" if mode == "password" else "")
            entry.insert(0, value)
            entry.grid(row=row, column=1, sticky="ew", pady=5)
            self.fields[key] = entry
        row = len(values)
        ctk.CTkLabel(form, text="Bağlantı modu", text_color="#475569").grid(row=row, column=0, sticky="w", padx=(0, 16), pady=5)
        self.mode_var = ctk.StringVar(value=self.settings.connection_mode)
        ctk.CTkOptionMenu(form, variable=self.mode_var, values=("Otomatik", "Sadece İnternet", "Sadece GSM")).grid(row=row, column=1, sticky="w", pady=5)
        actions = ctk.CTkFrame(self, fg_color="transparent")
        actions.pack(fill="x", pady=(10, 0))
        ctk.CTkButton(actions, text="Ayarları Kaydet", command=self.save).pack(side="left")
        ctk.CTkButton(actions, text="İnternet Bağlantısını Test Et", command=self.test_internet).pack(side="left", padx=6)
        ctk.CTkButton(actions, text="GSM Bağlantısını Test Et", command=self.test_gsm, fg_color="#C2410C", hover_color="#9A3412").pack(side="left", padx=6)
        ctk.CTkButton(actions, text="SMS Alıcı Sunucusunu Başlat", command=self.start_receiver, fg_color="#0F766E", hover_color="#115E59").pack(side="left", padx=6)
        ctk.CTkButton(actions, text="Webhook Kaydet", command=self.register_webhook, fg_color="#7C3AED", hover_color="#6D28D9").pack(side="left", padx=6)
        self.status_label = ctk.CTkLabel(self, text="Hazır.", text_color="#64748B", wraplength=760, justify="left")
        self.status_label.pack(anchor="w", pady=(8, 0))

    def _values(self) -> dict[str, str]:
        values = {key: entry.get().strip() for key, entry in self.fields.items()}
        values["ESITAI_DATABASE_PATH"] = str(self.settings.database_path)
        values["ESITAI_CONNECTION_MODE"] = self.mode_var.get()
        return values

    def save(self) -> bool:
        values = self._values()
        try:
            apply_settings(values)
            save_settings(values)
            self.connection_manager.update_settings(self.settings)
            self.receiver.update_settings(self.settings)
            self._status("Ayarlar kaydedildi.", "#047857")
            return True
        except (KeyError, ValueError):
            self._status("Port ve timeout alanları geçerli sayılar olmalı.", "#B91C1C")
            return False

    def test_internet(self) -> None:
        if not self.save():
            return
        self._status("Merkezi /health kontrol ediliyor…", "#2563EB")
        threading.Thread(target=self._internet_worker, daemon=True).start()

    def _internet_worker(self) -> None:
        try:
            ok = self.connection_manager.internet.health()
            message = "İnternet bağlı: merkezi backend /health başarılı." if ok else "Backend yanıt verdi ancak sağlık durumu uygun değil."
            color = "#047857" if ok else "#B45309"
        except Exception:
            message, color = "Merkezi backend'e ulaşılamadı.", "#B91C1C"
        self.after(0, lambda: self._status(message, color))

    def test_gsm(self) -> None:
        if not self.save():
            return
        self._status("SMSGate Local Server kontrol ediliyor…", "#2563EB")
        threading.Thread(target=self._gsm_worker, daemon=True).start()

    def _gsm_worker(self) -> None:
        try:
            self.connection_manager.gsm.test_connection()
            message, color = "GSM hazır: SMSGate Local Server erişilebilir.", "#C2410C"
        except Exception:
            message, color = "SMSGate Local Server'a ulaşılamadı.", "#B91C1C"
        self.after(0, lambda: self._status(message, color))

    def start_receiver(self) -> None:
        if not self.save():
            return
        try:
            url = self.receiver.start()
            self._status(f"SMS alıcı sunucusu çalışıyor: {url}", "#047857")
        except OSError:
            self._status("Webhook portu açılamadı. Windows Güvenlik Duvarı veya başka bir işlem portu engelliyor olabilir.", "#B91C1C")

    def register_webhook(self) -> None:
        if not self.save():
            return
        try:
            url = self.receiver.start()
            threading.Thread(target=self._register_worker, args=(url,), daemon=True).start()
            self._status("SMSGate webhook kaydı gönderiliyor…", "#2563EB")
        except OSError:
            self._status("Webhook alıcı portu açılamadı.", "#B91C1C")

    def _register_worker(self, url: str) -> None:
        try:
            self.connection_manager.gsm.register_webhook(url)
            message, color = f"Webhook kaydedildi: {url}", "#047857"
        except Exception:
            message, color = "Webhook kaydı başarısız. Local Server HTTPS şartını ve kimlik bilgilerini kontrol edin.", "#B91C1C"
        self.after(0, lambda: self._status(message, color))

    def _status(self, message: str, color: str) -> None:
        if self.status_label is not None:
            self.status_label.configure(text=message, text_color=color)
