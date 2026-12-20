from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Question:
    prompt: str
    options: tuple[str, ...]
    answer: int


SAMPLE_LESSONS = {
    "Matematik": ["Üslü Sayılar", "Denklemler", "Köklü Sayılar"],
    "Fizik": ["Hareket", "Kuvvet", "Enerji"],
    "Kimya": ["Atom ve Periyodik Sistem", "Kimyasal Türler", "Maddenin Halleri"],
    "Biyoloji": ["Hücre", "Canlıların Ortak Özellikleri", "Kalıtım"],
    "Türk Dili ve Edebiyatı": ["Sözcükte Anlam", "Şiir Bilgisi", "Hikâye"],
    "Tarih": ["Tarih ve Zaman", "İlk Çağ Medeniyetleri", "Türklerin İlk Dönemleri"],
    "Coğrafya": ["Doğa ve İnsan", "Harita Bilgisi", "İklim Bilgisi"],
}


SAMPLE_QUIZ = [
    Question("2³ kaçtır?", ("6", "8", "9", "12"), 1),
    Question("x + 4 = 9 denkleminde x kaçtır?", ("3", "4", "5", "6"), 2),
]
