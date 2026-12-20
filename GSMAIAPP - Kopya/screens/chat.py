from __future__ import annotations

import threading
import tkinter as tk
import queue
from tkinter import messagebox

import customtkinter as ctk


class LegacyChatScreen(ctk.CTkFrame):
    def __init__(self, master, database, connection_manager, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        self.database = database
        self.connection_manager = connection_manager
        self._build()
        self._restore_history()

    def _build(self):
        ctk.CTkLabel(self, text="AI Öğretmen", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w", pady=(0, 4))
        ctk.CTkLabel(self, text="Sorunu yaz; bağlantı türü otomatik seçilir.", text_color="#64748B").pack(anchor="w", pady=(0, 14))
        self.messages = ctk.CTkTextbox(self, corner_radius=14, wrap="word", state="disabled")
        self.messages.pack(fill="both", expand=True, pady=(0, 12))
        row = ctk.CTkFrame(self, fg_color="transparent")
        row.pack(fill="x")
        self.entry = ctk.CTkEntry(row, placeholder_text="Örneğin: Üslü sayıları anlatır mısın?", height=42)
        self.entry.pack(side="left", fill="x", expand=True, padx=(0, 8))
        self.entry.bind("<Return>", lambda _event: self.submit())
        self.send_button = ctk.CTkButton(row, text="Gönder", width=100, height=42, command=self.submit)
        self.send_button.pack(side="right")

    def _restore_history(self):
        for message in self.database.recent_messages():
            self._append("Sen" if message["direction"] == "user" else "EşitAI", message["text"], message["transport"])

    def _append(self, author: str, text: str, transport: str):
        self.messages.configure(state="normal")
        self.messages.insert("end", f"{author} · {transport}\n{text}\n\n")
        self.messages.configure(state="disabled")
        self.messages.see("end")

    def submit(self):
        message = self.entry.get().strip()
        if not message:
            return
        self.entry.delete(0, "end")
        self.send_button.configure(state="disabled", text="Gönderiliyor…")
        self.database.add_message("user", message, "local")
        self._append("Sen", message, "yerel")
        threading.Thread(target=self._send_worker, args=(message,), daemon=True).start()

    def _send_worker(self, message: str):
        result = self.connection_manager.send(message)
        self.after(0, lambda: self._finish_send(result.answer, result.transport, result.queued))

    def _finish_send(self, answer: str, transport: str, queued: bool):
        self.database.add_message("assistant", answer, transport)
        self._append("EşitAI", answer, transport)
        self.send_button.configure(state="normal", text="Gönder")
        if queued:
            messagebox.showinfo("Çevrimdışı kuyruk", "Mesajın yerel kuyruğa alındı.")
class ChatScreen(ctk.CTkFrame):
    def __init__(self, master, database, connection_manager, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        self.database = database
        self.connection_manager = connection_manager
        self.settings = connection_manager.settings
        self.waiting_frame: ctk.CTkFrame | None = None
        self.incoming_queue: queue.Queue[str] = queue.Queue()
        self._build()
        self._restore_history()
        self.connection_manager.set_gsm_callback(self._on_gsm_message)
        self._refresh_status()
        self.after(100, self._drain_incoming_queue)

    def _build(self) -> None:
        header = ctk.CTkFrame(self, fg_color="transparent")
        header.pack(fill="x", pady=(0, 12))
        ctk.CTkLabel(header, text="AI Öğretmen", font=ctk.CTkFont(size=26, weight="bold")).pack(side="left")
        self.status_label = ctk.CTkLabel(header, text="Durum kontrol ediliyor…", text_color="#2563EB")
        self.status_label.pack(side="left", padx=14)
        ctk.CTkButton(header, text="Yeni sohbet", width=110, command=self.new_chat).pack(side="right")
        controls = ctk.CTkFrame(self, fg_color="transparent")
        controls.pack(fill="x", pady=(0, 10))
        ctk.CTkLabel(controls, text="Bağlantı modu:", text_color="#475569").pack(side="left")
        self.mode_var = ctk.StringVar(value=self.settings.connection_mode)
        self.mode_menu = ctk.CTkOptionMenu(controls, variable=self.mode_var, values=("Otomatik", "Sadece İnternet", "Sadece GSM"), command=self._mode_changed)
        self.mode_menu.pack(side="left", padx=8)
        self.messages = ctk.CTkScrollableFrame(self, corner_radius=14, fg_color="#E2E8F0")
        self.messages.pack(fill="both", expand=True, pady=(0, 12))
        row = ctk.CTkFrame(self, fg_color="transparent")
        row.pack(fill="x")
        self.entry = ctk.CTkEntry(row, placeholder_text="Örneğin: Üslü sayıları anlatır mısın?", height=42)
        self.entry.pack(side="left", fill="x", expand=True, padx=(0, 8))
        self.entry.bind("<Return>", lambda _event: self.submit())
        self.send_button = ctk.CTkButton(row, text="Gönder", width=100, height=42, command=self.submit)
        self.send_button.pack(side="right")

    def _mode_changed(self, value: str) -> None:
        self.settings.connection_mode = value

    def _restore_history(self) -> None:
        for message in self.database.recent_messages():
            self._append_bubble("Sen" if message["direction"] == "user" else "EşitAI", message["text"], message["transport"])

    def _append_bubble(self, author: str, text: str, transport: str) -> None:
        row = ctk.CTkFrame(self.messages, fg_color="transparent")
        row.pack(fill="x", pady=5, padx=8)
        is_user = author == "Sen"
        bubble = ctk.CTkFrame(row, corner_radius=14, fg_color="#2563EB" if is_user else "#FFFFFF")
        bubble.pack(side="right" if is_user else "left", padx=(70, 0) if is_user else (0, 70))
        ctk.CTkLabel(bubble, text=f"{author} · {transport}", text_color="#DBEAFE" if is_user else "#64748B", font=ctk.CTkFont(size=11)).pack(anchor="w", padx=12, pady=(8, 0))
        ctk.CTkLabel(bubble, text=text, text_color="#FFFFFF" if is_user else "#0F172A", wraplength=620, justify="left").pack(anchor="w", padx=12, pady=(2, 10))
        self.after(20, lambda: self.messages._parent_canvas.yview_moveto(1.0))

    def _append_waiting(self) -> None:
        self.waiting_frame = ctk.CTkFrame(self.messages, corner_radius=14, fg_color="#FFF7ED")
        self.waiting_frame.pack(anchor="w", fill="x", padx=8, pady=5)
        ctk.CTkLabel(self.waiting_frame, text="GSM · bekleniyor", text_color="#C2410C").pack(anchor="w", padx=12, pady=(8, 0))
        ctk.CTkLabel(self.waiting_frame, text="GSM üzerinden gönderildi, yapay zekâ cevabı bekleniyor...", text_color="#9A3412").pack(anchor="w", padx=12, pady=(2, 10))

    def submit(self) -> None:
        message = self.entry.get().strip()
        if not message or self.waiting_frame is not None:
            return
        self.entry.delete(0, "end")
        self.send_button.configure(state="disabled", text="Gönderiliyor…")
        self.database.add_message("user", message, self.mode_var.get())
        self._append_bubble("Sen", message, self.mode_var.get())
        threading.Thread(target=self._send_worker, args=(message,), daemon=True).start()

    def _send_worker(self, message: str) -> None:
        try:
            result = self.connection_manager.send(message)
            self.after(0, lambda: self._finish_send(result))
        except Exception:
            self.after(0, lambda: self._finish_send(None))

    def _finish_send(self, result) -> None:
        self.send_button.configure(state="normal", text="Gönder")
        if result is None or result.error:
            self._append_bubble("Sistem", result.error if result else "Mesaj işlenirken beklenmeyen bir hata oluştu.", "hata")
            return
        if result.waiting_for_sms:
            self._append_waiting()
            self.send_button.configure(state="disabled", text="Cevap bekleniyor…")
            return
        if result.answer:
            self.database.add_message("assistant", result.answer, result.transport)
            self._append_bubble("EşitAI", result.answer, result.transport)

    def _on_gsm_message(self, answer: str, _question: str) -> None:
        self.incoming_queue.put(answer)

    def _drain_incoming_queue(self) -> None:
        try:
            while True:
                self._show_gsm_answer(self.incoming_queue.get_nowait())
        except queue.Empty:
            pass
        self.after(100, self._drain_incoming_queue)

    def _show_gsm_answer(self, answer: str) -> None:
        if self.waiting_frame is not None:
            self.waiting_frame.destroy()
            self.waiting_frame = None
        self._append_bubble("EşitAI", answer, "gsm")
        self.send_button.configure(state="normal", text="Gönder")

    def new_chat(self) -> None:
        if self.waiting_frame is not None:
            return
        for child in self.messages.winfo_children():
            child.destroy()
        self._append_bubble("EşitAI", "Yeni sohbet başladı. Nasıl yardımcı olabilirim?", "yerel")

    def _refresh_status(self) -> None:
        threading.Thread(target=self._status_worker, daemon=True).start()

    def _status_worker(self) -> None:
        status = self.connection_manager.check_status()
        self.after(0, lambda: self._set_status(status))
        self.after(15000, self._refresh_status)

    def _set_status(self, status: str) -> None:
        labels = {"internet": ("● İnternet bağlı", "#047857"), "gsm": ("● GSM hazır", "#C2410C"), "offline": ("● Bağlantı yok", "#B91C1C")}
        text, color = labels.get(status, ("● Durum bilinmiyor", "#2563EB"))
        self.status_label.configure(text=text, text_color=color)
