
import hmac
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Header, HTTPException, Query, status
from pydantic import BaseModel, Field

from .config import settings
from .db import Database
from .gateway import SmsGateway
from .gemini_service import GeminiTeacher
from .models import HealthResponse, SmsWebhook

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("esitai")

db = Database(settings.resolved_database_path())
teacher = GeminiTeacher(settings)
gateway = SmsGateway(settings)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init()
    yield


app = FastAPI(
    title="EşitAI API",
    version="0.2.0",
    lifespan=lifespan
)


# ==========================================
# INTERNET CHAT MODELLERI
# ==========================================

class ChatRequest(BaseModel):
    phone_number: str = Field(min_length=1)
    message: str = Field(min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    status: str
    answer: str
    transport: str


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():
    return {
        "name": "EsitAI",
        "version": "0.2.0",
        "transports": ["internet", "gsm"]
    }


# ==========================================
# HEALTH ENDPOINT
# ==========================================

@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        gemini_configured=bool(settings.gemini_api_key),
        gateway_configured=bool(
            settings.gateway_username
            and settings.gateway_password
        ),
    )


# ==========================================
# INTERNET CHAT ENDPOINT
# ==========================================

@app.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    api_key: str | None = Header(
        default=None,
        alias="X-API-Key"
    ),
):
    if (
        not settings.webhook_secret
        or not hmac.compare_digest(
            api_key or "",
            settings.webhook_secret
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid API key"
        )

    question = request.message.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Empty message"
        )

    try:
        student = db.get_or_create_student(
            request.phone_number.strip()
        )

        history = [
            dict(row)
            for row in db.recent_messages(student["id"])
        ]

        db.add_message(
            student["id"],
            "inbound",
            question
        )

        answer = await teacher.answer(
            question,
            student["grade_level"],
            history
        )

        db.add_message(
            student["id"],
            "outbound",
            answer
        )

        logger.info("Internet chat processed successfully")

        return ChatResponse(
            status="success",
            answer=answer,
            transport="internet"
        )

    except Exception:
        logger.exception("Internet chat processing failed")

        raise HTTPException(
            status_code=502,
            detail="AI processing failed"
        )


# ==========================================
# GSM / SMS WEBHOOK
# ==========================================

@app.post(
    "/webhooks/sms",
    status_code=status.HTTP_202_ACCEPTED
)
async def receive_sms(
    event: SmsWebhook,
    webhook_secret: str | None = Header(
        default=None,
        alias=settings.webhook_secret_header
    ),
    token: str | None = Query(default=None),
) -> dict[str, str]:

    provided_secret = webhook_secret or token or ""

    if (
        not settings.webhook_secret
        or not hmac.compare_digest(
            provided_secret,
            settings.webhook_secret
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid webhook secret"
        )

    if event.event not in {
        "sms:received",
        "sms:batch:received"
    }:
        return {"status": "ignored"}

    if not db.claim_event(event.id):
        return {"status": "duplicate"}

    sender = event.payload.sender

    student = db.get_or_create_student(sender)

    question = event.payload.message.strip()

    db.add_message(
        student["id"],
        "inbound",
        question,
        event.payload.messageId
    )

    try:
        history = [
            dict(row)
            for row in db.recent_messages(student["id"])
        ]

        answer = await teacher.answer(
            question,
            student["grade_level"],
            history
        )

        await gateway.send_sms(sender, answer)

        db.add_message(
            student["id"],
            "outbound",
            answer
        )

    except Exception:
        logger.exception("SMS processing failed")

        fallback = (
            "Şu an yanıt veremiyorum. "
            "Lütfen biraz sonra tekrar dene."
        )

        try:
            await gateway.send_sms(sender, fallback)

            db.add_message(
                student["id"],
                "outbound",
                fallback
            )

        except Exception:
            logger.exception("Fallback SMS failed")

        raise HTTPException(
            status_code=502,
            detail="Message processing failed"
        )

    return {"status": "processed"}
