from typing import Any

from pydantic import BaseModel, Field


class SmsPayload(BaseModel):
    messageId: str | None = None
    sender: str
    recipient: str | None = None
    message: str = Field(min_length=1)
    simNumber: int | None = None
    receivedAt: str | None = None


class SmsWebhook(BaseModel):
    id: str
    webhookId: str | None = None
    event: str
    deviceId: str | None = None
    payload: SmsPayload


class HealthResponse(BaseModel):
    status: str
    gemini_configured: bool
    gateway_configured: bool


class StudentUpsert(BaseModel):
    phone_number: str
    grade_level: str | None = None


class OutgoingMessage(BaseModel):
    phone_number: str
    text: str

