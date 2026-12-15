import tempfile
import uuid
from datetime import UTC, datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from docproc.extraction.extractor import extract, run_checks
from docproc.extraction.schema_loader import load_schema
from docproc.extraction.text import extract_text, extract_text_pdf
from docproc.providers.ollama import OllamaProvider
from docproc.storage.base import Extraction
from docproc.storage.sqlite import SQLiteBackend


class ExtractionResponse(BaseModel):
    id: str
    schema_name: str
    filename: str
    fields: dict
    created_at: str


class CorrectionRequest(BaseModel):
    corrections: dict


app = FastAPI(title="docproc", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


import os
storage = SQLiteBackend(path=os.environ.get("DB_PATH", "extractions.db"))


@app.get("/v1/extractions", response_model=list[ExtractionResponse])
def list_extractions() -> list[ExtractionResponse]:
    return [ExtractionResponse(**vars(r)) for r in storage.list_all()]


@app.post("/v1/extractions", response_model=ExtractionResponse)
async def create_extraction(file: UploadFile, schema_name: str):
    content = await file.read()
    filename = file.filename or "upload"

    suffix = Path(filename).suffix.lower()
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(content)
        tmp_path = Path(tmp.name)

    if suffix == ".pdf":
        text = extract_text_pdf(tmp_path)
    else:
        text = extract_text(tmp_path)

    schema = load_schema(schema_name)
    fields = extract(text, schema, OllamaProvider())

    record = Extraction(
        id=str(uuid.uuid4()),
        schema_name=schema_name,
        filename=filename,
        fields=fields,
        created_at=datetime.now(UTC).isoformat(),
    )

    storage.save(record)
    return ExtractionResponse(**vars(record))


@app.get("/v1/extractions/{id}", response_model=ExtractionResponse)
def get_extraction(id: str):
    record = storage.get(id)

    if record is None:
        raise HTTPException(status_code=404, detail="Extraction not found")

    return ExtractionResponse(**vars(record))


@app.patch("/v1/extractions/{id}", response_model=ExtractionResponse)
def update_extraction(id: str, body: CorrectionRequest):
    record = storage.update(id, body.corrections)

    if record is None:
        raise HTTPException(status_code=404, detail="Extraction not found")

    checked_fields = {k for k in record.fields if k.endswith("__needs_review")}
    for flag_key in checked_fields:
        field_name = flag_key.replace("__needs_review", "")
        record.fields[f"{field_name}__needs_review"] = False
        record.fields[f"{field_name}__reason"] = ""
    checks = run_checks(record.fields)
    for field_name, result in checks.items():
        record.fields[f"{field_name}__needs_review"] = result.needs_review
        record.fields[f"{field_name}__reason"] = result.reason
    storage.update(id, record.fields)

    return ExtractionResponse(**vars(record))
