import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class Database:
    def __init__(self, path: Path):
        self.path = path
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.path)
        connection.row_factory = sqlite3.Row
        return connection

    def init(self) -> None:
        with self.connect() as connection:
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS students (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    phone_number TEXT UNIQUE NOT NULL,
                    grade_level TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    student_id INTEGER NOT NULL,
                    direction TEXT NOT NULL CHECK(direction IN ('inbound', 'outbound')),
                    text TEXT NOT NULL,
                    gateway_message_id TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(student_id) REFERENCES students(id)
                );
                CREATE TABLE IF NOT EXISTS processed_events (
                    event_id TEXT PRIMARY KEY,
                    processed_at TEXT NOT NULL
                );
                """
            )

    def get_or_create_student(self, phone_number: str) -> sqlite3.Row:
        now = utc_now()
        with self.connect() as connection:
            connection.execute(
                "INSERT INTO students(phone_number, created_at, updated_at) VALUES (?, ?, ?) "
                "ON CONFLICT(phone_number) DO UPDATE SET updated_at=excluded.updated_at",
                (phone_number, now, now),
            )
            return connection.execute("SELECT * FROM students WHERE phone_number = ?", (phone_number,)).fetchone()

    def set_grade_level(self, phone_number: str, grade_level: str) -> None:
        with self.connect() as connection:
            connection.execute("UPDATE students SET grade_level=?, updated_at=? WHERE phone_number=?", (grade_level, utc_now(), phone_number))

    def add_message(self, student_id: int, direction: str, text: str, gateway_message_id: str | None = None) -> None:
        with self.connect() as connection:
            connection.execute(
                "INSERT INTO messages(student_id, direction, text, gateway_message_id, created_at) VALUES (?, ?, ?, ?, ?)",
                (student_id, direction, text, gateway_message_id, utc_now()),
            )

    def recent_messages(self, student_id: int, limit: int = 8) -> list[sqlite3.Row]:
        with self.connect() as connection:
            rows = connection.execute(
                "SELECT direction, text FROM messages WHERE student_id=? ORDER BY id DESC LIMIT ?", (student_id, limit)
            ).fetchall()
        return list(reversed(rows))

    def claim_event(self, event_id: str) -> bool:
        with self.connect() as connection:
            try:
                connection.execute("INSERT INTO processed_events(event_id, processed_at) VALUES (?, ?)", (event_id, utc_now()))
                return True
            except sqlite3.IntegrityError:
                return False

