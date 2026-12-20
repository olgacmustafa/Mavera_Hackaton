from google import genai

from .config import Settings


class GeminiTeacher:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.client = genai.Client(api_key=settings.gemini_api_key) if settings.gemini_api_key else None

    async def answer(self, question: str, grade_level: str | None, history: list[dict[str, str]]) -> str:
        if self.client is None:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        context = "\n".join(f"{item['direction']}: {item['text']}" for item in history[-6:]) or "(yok)"
        prompt = f"""Sen EşitAI adlı Türkçe eğitim asistanısın. Öğrenciye doğrudan, sabırlı ve yaşına uygun yardım et.
Sınıf seviyesi: {grade_level or 'bilinmiyor'}
MEB müfredatına uygun ol; cevabı kısa SMS formatında yaz (en fazla {self.settings.max_sms_chars} karakter).
Sadece sonucu verme: mümkünse bir-iki kısa adımla öğret. Emin olmadığın bilgiyi uydurma.
Konuşma geçmişi:
{context}
Öğrencinin sorusu: {question}
"""
        response = await self.client.aio.models.generate_content(model=self.settings.gemini_model, contents=prompt)
        text = (response.text or "Sorunu anlayamadım. Lütfen biraz daha açık yazar mısın?").strip()
        return text[: self.settings.max_sms_chars]

