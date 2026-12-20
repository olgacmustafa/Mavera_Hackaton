from __future__ import annotations

import customtkinter as ctk


class DashboardScreen(ctk.CTkFrame):
    def __init__(self, master, settings, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        ctk.CTkLabel(self, text=f"Hoş geldin, {settings.student_name}!", font=ctk.CTkFont(size=28, weight="bold")).pack(anchor="w")
        ctk.CTkLabel(self, text="Her yerde, herkes için eğitim.", text_color="#64748B", font=ctk.CTkFont(size=15)).pack(anchor="w", pady=(4, 24))
        cards = ctk.CTkFrame(self, fg_color="transparent")
        cards.pack(fill="x")
        for title, value, color in (("Günlük hedef", "0 / 30 dk", "#2563EB"), ("Başarı oranı", "%0", "#059669"), ("Eksik konular", "Henüz yok", "#D97706")):
            card = ctk.CTkFrame(cards, corner_radius=16, fg_color="#FFFFFF")
            card.pack(side="left", fill="x", expand=True, padx=(0, 12))
            ctk.CTkLabel(card, text=title, text_color="#64748B").pack(anchor="w", padx=18, pady=(18, 2))
            ctk.CTkLabel(card, text=value, text_color=color, font=ctk.CTkFont(size=20, weight="bold")).pack(anchor="w", padx=18, pady=(0, 18))
        ctk.CTkLabel(self, text="Önerilen başlangıç", font=ctk.CTkFont(size=18, weight="bold")).pack(anchor="w", pady=(30, 8))
        ctk.CTkLabel(self, text="AI Öğretmen ekranından bir soru sorarak öğrenmeye başlayabilirsin.\nDersler ve örnek testler bağlantı olmadan da kullanılabilir.", justify="left", text_color="#475569").pack(anchor="w")
