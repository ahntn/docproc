import json
import sqlite3

from docproc.storage.base import Extraction


class SQLiteBackend:
    def __init__(self, path: str = "extractions.db") -> None:
        self.path = path
        self._init_db()

    def _init_db(self) -> None:
        with sqlite3.connect(self.path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS extractions (
                    id TEXT PRIMARY KEY,
                    schema_name TEXT NOT NULL,
                    filename TEXT NOT NULL,
                    fields TEXT NOT NULL, -- JSON
                    created_at TEXT NOT NULL
                )
            """)

    def save(self, extraction: Extraction) -> None:
        with sqlite3.connect(self.path) as conn:
            conn.execute(
                "INSERT INTO extractions VALUES (?, ?, ?, ?, ?)",
                (
                    extraction.id,
                    extraction.schema_name,
                    extraction.filename,
                    json.dumps(extraction.fields),
                    extraction.created_at,
                ),
            )

    def get(self, id: str) -> Extraction | None:
        with sqlite3.connect(self.path) as conn:
            row = conn.execute(
                "SELECT id, schema_name, filename, fields, created_at "
                "FROM extractions WHERE id = ?",
                (id,),
            ).fetchone()
        if row is None:
            return None
        return Extraction(
            id=row[0],
            schema_name=row[1],
            filename=row[2],
            fields=json.loads(row[3]),
            created_at=row[4],
        )

    def list_all(self) -> list[Extraction]:
        with sqlite3.connect(self.path) as conn:
            rows = conn.execute(
                "SELECT id, schema_name, filename, fields, created_at "
                "FROM extractions ORDER BY created_at DESC"
            ).fetchall()
        return [
            Extraction(
                id=r[0],
                schema_name=r[1],
                filename=r[2],
                fields=json.loads(r[3]),
                created_at=r[4],
            )
            for r in rows
        ]

    def update(self, id: str, corrections: dict) -> Extraction | None:
        existing = self.get(id)
        if existing is None:
            return None
        existing.fields.update(corrections)
        with sqlite3.connect(self.path) as conn:
            conn.execute(
                "UPDATE extractions SET fields = ? WHERE id = ?",
                (json.dumps(existing.fields), id),
            )
        return existing
