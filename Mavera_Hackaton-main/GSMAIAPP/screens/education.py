from __future__ import annotations

import customtkinter as ctk

from services.education import SAMPLE_LESSONS, SAMPLE_QUIZ


class LessonsScreen(ctk.CTkFrame):
    def __init__(self, master, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        ctk.CTkLabel(self, text="Derslerim", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w")
        ctk.CTkLabel(self, text="Çevrimdışı örnek ders içerikleri", text_color="#64748B").pack(anchor="w", pady=(4, 18))
        for subject, topics in SAMPLE_LESSONS.items():
            card = ctk.CTkFrame(self, corner_radius=14, fg_color="#FFFFFF")
            card.pack(fill="x", pady=5)
            ctk.CTkLabel(card, text=subject, font=ctk.CTkFont(size=16, weight="bold")).pack(anchor="w", padx=16, pady=(12, 2))
            ctk.CTkLabel(card, text=" · ".join(topics), text_color="#475569").pack(anchor="w", padx=16, pady=(0, 12))


class ExamsScreen(ctk.CTkFrame):
    def __init__(self, master, database, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        self.database = database
        self.index = 0
        self.correct = 0
        self.answer_buttons: list[ctk.CTkButton] = []
        ctk.CTkLabel(self, text="Sınavlar", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w")
        self.prompt = ctk.CTkLabel(self, text="", font=ctk.CTkFont(size=18), wraplength=700, justify="left")
        self.prompt.pack(anchor="w", pady=(24, 16))
        self.options = ctk.CTkFrame(self, fg_color="transparent")
        self.options.pack(fill="x")
        self.result = ctk.CTkLabel(self, text="", text_color="#047857")
        self.result.pack(anchor="w", pady=18)
        self._show_question()

    def _show_question(self):
        if self.index >= len(SAMPLE_QUIZ):
            self.database.save_quiz_result("Matematik", "Seviye Tespit", self.correct, len(SAMPLE_QUIZ))
            self.prompt.configure(text="Sınav tamamlandı.")
            self.result.configure(text=f"Sonuç: {self.correct}/{len(SAMPLE_QUIZ)} doğru")
            for button in self.answer_buttons:
                button.configure(state="disabled")
            return
        question = SAMPLE_QUIZ[self.index]
        self.prompt.configure(text=f"{self.index + 1}. {question.prompt}")
        for button in self.answer_buttons:
            button.destroy()
        self.answer_buttons = []
        for option_index, option in enumerate(question.options):
            button = ctk.CTkButton(self.options, text=option, command=lambda selected=option_index: self._answer(selected))
            button.pack(anchor="w", pady=4)
            self.answer_buttons.append(button)

    def _answer(self, selected: int):
        if selected == SAMPLE_QUIZ[self.index].answer:
            self.correct += 1
        self.index += 1
        self._show_question()


class ProgressScreen(ctk.CTkFrame):
    def __init__(self, master, database, **kwargs):
        super().__init__(master, fg_color="transparent", **kwargs)
        ctk.CTkLabel(self, text="Gelişimim", font=ctk.CTkFont(size=26, weight="bold")).pack(anchor="w")
        ctk.CTkLabel(self, text="Yerel SQLite verilerine göre ders performansın", text_color="#64748B").pack(anchor="w", pady=(4, 18))
        scores = database.subject_scores()
        if not scores:
            ctk.CTkLabel(self, text="Henüz tamamlanmış bir sınav yok.").pack(anchor="w")
        for score in scores:
            total = score["total"] or 1
            percent = round((score["correct"] / total) * 100)
            ctk.CTkLabel(self, text=f"{score['subject']}: %{percent} ({score['correct']}/{score['total']})", font=ctk.CTkFont(size=16)).pack(anchor="w", pady=5)
