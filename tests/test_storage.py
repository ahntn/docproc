from pathlib import Path

from docproc.storage.base import Extraction
from docproc.storage.sqlite import SQLiteBackend


def init_db(path: Path) -> SQLiteBackend:
    return SQLiteBackend(path=str(path / "test.db"))


def test_save_and_get(tmp_path: Path):
    id = "uid"
    data = Extraction(
        id=id,
        schema_name="sample",
        filename="sample.docx",
        fields={"fieldA": "A", "fieldB": "B"},
        created_at="2024-01-15T00:00:00",
    )

    backend = init_db(tmp_path)
    backend.save(data)
    retrieved = backend.get(id)

    assert retrieved.id == id


def test_get_missing_returns_none(tmp_path: Path):
    backend = init_db(tmp_path)

    retrieved = backend.get("fake")
    assert retrieved is None


def test_update_merges_corrections(tmp_path: Path):
    backend = init_db(tmp_path)

    id = "uid"
    data = Extraction(
        id=id,
        schema_name="sample",
        filename="sample.docx",
        fields={"fieldA": "A", "fieldB": "B"},
        created_at="2024-01-15T00:00:00",
    )

    backend.save(data)

    backend.update(id, {"invoice_number": "INV-9999"})

    retrieved = backend.get(id)
    assert retrieved.fields["invoice_number"] == "INV-9999"
