"""API tests: real FastAPI routes, a temporary database and a fake model."""

from __future__ import annotations

from pathlib import Path

import pytest
from docx import Document
from fastapi.testclient import TestClient

from docproc.api import main
from docproc.extraction.schema_loader import DocumentSchema
from docproc.providers.fake import FakeProvider
from docproc.storage.sqlite import SQLiteBackend


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    # Swap the app's database and model for test ones; pytest undoes this after each test.
    monkeypatch.setattr(main, "storage", SQLiteBackend(path=str(tmp_path / "test.db")))
    monkeypatch.setattr(main, "OllamaProvider", FakeProvider)
    return TestClient(main.app)


@pytest.fixture
def invoice_path(tmp_path: Path) -> Path:
    doc = Document()
    doc.add_paragraph("Invoice INV-0001 from Acme Corp")
    path = tmp_path / "invoice.docx"
    doc.save(path)
    return path


def upload(client: TestClient, path: Path) -> dict:
    with path.open("rb") as file:
        response = client.post(
            "/v1/extractions",
            params={"schema_name": "invoice"},
            files={"file": (path.name, file)},
        )
    assert response.status_code == 200
    return response.json()


def test_health(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_is_empty_at_start(client: TestClient) -> None:
    assert client.get("/v1/extractions").json() == []


def test_upload_returns_extracted_fields(
    client: TestClient, invoice_path: Path
) -> None:
    record = upload(client, invoice_path)

    assert record["filename"] == "invoice.docx"
    assert record["fields"]["invoice_number"] == "INV-0001"


def test_uploaded_record_is_listed(client: TestClient, invoice_path: Path) -> None:
    record = upload(client, invoice_path)

    assert client.get("/v1/extractions").json() == [record]


def test_get_returns_uploaded_record(client: TestClient, invoice_path: Path) -> None:
    record = upload(client, invoice_path)

    assert client.get(f"/v1/extractions/{record['id']}").json() == record


def test_get_unknown_id_is_404(client: TestClient) -> None:
    assert client.get("/v1/extractions/missing").status_code == 404


def test_patch_saves_correction(client: TestClient, invoice_path: Path) -> None:
    record = upload(client, invoice_path)

    client.patch(
        f"/v1/extractions/{record['id']}",
        json={"corrections": {"vendor_name": "Beta Ltd"}},
    )

    saved = client.get(f"/v1/extractions/{record['id']}").json()
    assert saved["fields"]["vendor_name"] == "Beta Ltd"


@pytest.mark.parametrize(
    ("issue_date", "needs_review"),
    [("not-a-date", True), ("2024-02-01", False)],
)
def test_patch_revalidates_dates(
    client: TestClient, invoice_path: Path, issue_date: str, needs_review: bool
) -> None:
    record = upload(client, invoice_path)

    response = client.patch(
        f"/v1/extractions/{record['id']}",
        json={"corrections": {"issue_date": issue_date}},
    )

    assert response.json()["fields"]["issue_date__needs_review"] is needs_review


def test_patch_unknown_id_is_404(client: TestClient) -> None:
    response = client.patch("/v1/extractions/missing", json={"corrections": {}})

    assert response.status_code == 404


class EmptyProvider:
    """A model that obeyed a prompt injection and returned nothing."""

    def extract(self, text: str, schema: DocumentSchema) -> dict:
        return {}


def test_empty_extraction_is_flagged_and_can_be_corrected(
    client: TestClient, invoice_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(main, "OllamaProvider", EmptyProvider)

    record = upload(client, invoice_path)

    assert record["fields"]["vendor_name"] is None
    assert record["fields"]["vendor_name__needs_review"] is True

    fixed = client.patch(
        f"/v1/extractions/{record['id']}",
        json={"corrections": {"vendor_name": "Acme Corp"}},
    ).json()

    assert fixed["fields"]["vendor_name__needs_review"] is False
    assert fixed["fields"]["invoice_number__needs_review"] is True
