from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from pathlib import Path


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class ClientDatabase:
    def __init__(self, path: Path):
        self.path = path
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.initialize()

    def connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.path)
        connection.row_factory = sqlite3.Row
        return connection

    def initialize(self) -> None:
        with self.connect() as connection:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    direction TEXT NOT NULL CHECK(direction IN ('user', 'assistant')),
                    text TEXT NOT NULL,
                    transport TEXT NOT NULL DEFAULT 'offline',
                    request_id TEXT,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS quiz_results (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    subject TEXT NOT NULL,
                    topic TEXT NOT NULL,
                    correct INTEGER NOT NULL,
                    total INTEGER NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS pending_messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    request_id TEXT UNIQUE NOT NULL,
                    text TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS pending_gsm (
                    id INTEGER PRIMARY KEY CHECK(id = 1),
                    question TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS processed_webhooks (
                    event_id TEXT PRIMARY KEY,
                    processed_at TEXT NOT NULL
                );
                """
            )

    def add_message(self, direction: str, text: str, transport: str, request_id: str | None = None) -> None:
        with self.connect() as connection:
            connection.execute(
                "INSERT INTO messages(direction, text, transport, request_id, created_at) VALUES (?, ?, ?, ?, ?)",
                (direction, text, transport, request_id, utc_now()),
            )

    def recent_messages(self, limit: int = 12) -> list[dict[str, str]]:
        with self.connect() as connection:
            rows = connection.execute(
                "SELECT direction, text, transport FROM messages ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
        return [dict(row) for row in reversed(rows)]

    def queue_message(self, request_id: str, text: str) -> None:
        with self.connect() as connection:
            connection.execute(
                "INSERT OR IGNORE INTO pending_messages(request_id, text, created_at) VALUES (?, ?, ?)",
                (request_id, text, utc_now()),
            )

    def set_pending_gsm(self, question: str) -> None:
        with self.connect() as connection:
            connection.execute(
                "INSERT INTO pending_gsm(id, question, created_at) VALUES (1, ?, ?) "
                "ON CONFLICT(id) DO UPDATE SET question=excluded.question, created_at=excluded.created_at",
                (question, utc_now()),
            )

    def pending_gsm(self) -> str | None:
        with self.connect() as connection:
            row = connection.execute("SELECT question FROM pending_gsm WHERE id=1").fetchone()
        return str(row["question"]) if row else None

    def clear_pending_gsm(self) -> None:
        with self.connect() as connection:
            connection.execute("DELETE FROM pending_gsm WHERE id=1")

    def claim_webhook(self, event_id: str) -> bool:
        with self.connect() as connection:
            try:
                connection.execute("INSERT INTO processed_webhooks(event_id, processed_at) VALUES (?, ?)", (event_id, utc_now()))
                return True
            except sqlite3.IntegrityError:
                return False

    def save_quiz_result(self, subject: str, topic: str, correct: int, total: int) -> None:
        with self.connect() as connection:
            connection.execute(
                "INSERT INTO quiz_results(subject, topic, correct, total, created_at) VALUES (?, ?, ?, ?, ?)",
                (subject, topic, correct, total, utc_now()),
            )

    def subject_scores(self) -> list[dict[str, object]]:
        with self.connect() as connection:
            rows = connection.execute(
                """SELECT subject, SUM(correct) AS correct, SUM(total) AS total
                   FROM quiz_results GROUP BY subject ORDER BY subject"""
            ).fetchall()
        return [dict(row) for row in rows]
