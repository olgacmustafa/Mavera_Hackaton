from __future__ import annotations

import customtkinter as ctk

from config import settings
from screens.chat import ChatScreen
from screens.dashboard import DashboardScreen
from screens.settings import SettingsScreen
from screens.education import ExamsScreen, LessonsScreen, ProgressScreen
from services.connection import ConnectionManager
from services.database import ClientDatabase
from services.gsm import GsmService
from services.internet import InternetService
from services.sms_receiver import SmsReceiver


class EsitAIApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.title("EşitAI · Her yerde, herkes için eğitim")
        self.geometry("1120x720")
        self.minsize(920, 600)
        ctk.set_appearance_mode("light")
        ctk.set_default_color_theme("blue")
        database = ClientDatabase(settings.resolved_database_path())
        connection = ConnectionManager(InternetService(settings), GsmService(settings), database)
        receiver = SmsReceiver(settings, connection.handle_sms_event)
        self._build_shell(database, connection, receiver)

    def _build_shell(self, database, connection, receiver):
        self.grid_columnconfigure(1, weight=1)
        self.grid_rowconfigure(0, weight=1)
        sidebar = ctk.CTkFrame(self, width=220, corner_radius=0, fg_color="#0F172A")
        sidebar.grid(row=0, column=0, sticky="nsew")
        sidebar.grid_propagate(False)
        ctk.CTkLabel(sidebar, text="EşitAI", text_color="#FFFFFF", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w", padx=24, pady=(30, 2))
        ctk.CTkLabel(sidebar, text="Her yerde, herkes için eğitim.", text_color="#94A3B8", wraplength=170, justify="left").pack(anchor="w", padx=24, pady=(0, 30))
        content = ctk.CTkFrame(self, fg_color="#F8FAFC", corner_radius=0)
        content.grid(row=0, column=1, sticky="nsew", padx=0, pady=0)
        content.grid_rowconfigure(0, weight=1)
        content.grid_columnconfigure(0, weight=1)
        screens = {}
        def show(name):
            for screen in screens.values():
                screen.grid_remove()
            screens[name].grid(row=0, column=0, sticky="nsew", padx=34, pady=30)
        screens["Ana Sayfa"] = DashboardScreen(content, settings)
        screens["AI Öğretmen"] = ChatScreen(content, database, connection)
        screens["Derslerim"] = LessonsScreen(content)
        screens["Sınavlar"] = ExamsScreen(content, database)
        screens["Gelişimim"] = ProgressScreen(content, database)
        screens["Ayarlar"] = SettingsScreen(content, settings, connection, receiver)
        for label in ("Ana Sayfa", "AI Öğretmen", "Derslerim", "Sınavlar", "Gelişimim", "Ayarlar"):
            command = (lambda name=label: show(name)) if label in screens else (lambda: None)
            ctk.CTkButton(sidebar, text=label, anchor="w", fg_color="transparent", hover_color="#1E293B", command=command).pack(fill="x", padx=14, pady=3)
        ctk.CTkLabel(sidebar, text="● Bağlantı otomatik", text_color="#34D399").pack(side="bottom", anchor="w", padx=24, pady=24)
        for child in sidebar.winfo_children():
            if "otomatik" in str(child.cget("text")).lower():
                child.destroy()
        self.sidebar_status = ctk.CTkLabel(sidebar, text="● Durum kontrol ediliyor…", text_color="#60A5FA")
        self.sidebar_status.pack(side="bottom", anchor="w", padx=24, pady=24)
        self._refresh_sidebar_status(connection, database)
        show("Ana Sayfa")

    def _refresh_sidebar_status(self, connection, database) -> None:
        def worker() -> None:
            if database.pending_gsm():
                label, color = "● Cevap bekleniyor", "#2563EB"
            else:
                state = connection.check_status()
                label, color = {
                    "internet": ("● İnternet bağlı", "#047857"),
                    "gsm": ("● GSM hazır", "#C2410C"),
                    "offline": ("● Bağlantı yok", "#B91C1C"),
                }.get(state, ("● Durum bilinmiyor", "#2563EB"))
            self.after(0, lambda: self.sidebar_status.configure(text=label, text_color=color))
            self.after(15000, lambda: self._refresh_sidebar_status(connection, database))

        import threading
        threading.Thread(target=worker, daemon=True).start()


if __name__ == "__main__":
    EsitAIApp().mainloop()
