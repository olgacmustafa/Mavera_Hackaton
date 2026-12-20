from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Callable

from config import Settings


class SmsReceiver:
    """Small local webhook receiver for SMSGate sms:received events."""

    def __init__(self, settings: Settings, event_handler: Callable[[dict], dict]):
        self.settings = settings
        self.event_handler = event_handler
        self.server: ThreadingHTTPServer | None = None
        self.thread: threading.Thread | None = None

    @property
    def webhook_url(self) -> str:
        return f"http://{self.settings.local_webhook_ip}:{self.settings.local_webhook_port}/webhooks/sms"

    @property
    def running(self) -> bool:
        return self.server is not None

    def update_settings(self, settings: Settings) -> None:
        self.settings = settings

    def start(self) -> str:
        if self.running:
            return self.webhook_url
        receiver = self

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self) -> None:  # noqa: N802
                if self.path != "/webhooks/sms":
                    self._respond(404, {"status": "not_found"})
                    return
                try:
                    length = int(self.headers.get("Content-Length", "0"))
                    event = json.loads(self.rfile.read(length).decode("utf-8"))
                    result = receiver.event_handler(event)
                    self._respond(202, result)
                except (ValueError, json.JSONDecodeError):
                    self._respond(400, {"status": "invalid_json"})
                except Exception:
                    self._respond(500, {"status": "processing_failed"})

            def _respond(self, status_code: int, payload: dict) -> None:
                body = json.dumps(payload).encode("utf-8")
                self.send_response(status_code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, _format: str, *_args) -> None:
                return

        self.server = ThreadingHTTPServer((self.settings.local_webhook_ip, self.settings.local_webhook_port), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, name="esitai-sms-receiver", daemon=True)
        self.thread.start()
        return self.webhook_url

    def stop(self) -> None:
        if self.server is not None:
            self.server.shutdown()
            self.server.server_close()
            self.server = None
        self.thread = None
