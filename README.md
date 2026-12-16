# docproc

[![CI](https://github.com/ahntn/docproc/actions/workflows/ci.yml/badge.svg)](https://github.com/ahntn/docproc/actions/workflows/ci.yml)

An invoice extractor that runs on your own machine. Upload a PDF or DOCX invoice, a local LLM pulls out the fields, rule-based checks flag the doubtful ones, and you correct them in a React UI.

It handles invoices only. It is a learning project, tested on synthetic documents, and not ready for production use.

![Uploading an invoice and viewing the extracted fields](docproc-demo.gif)

---

## What it does

1. **Extract**: the API reads the text of a PDF or DOCX invoice, sends it to a local Ollama model and gets back JSON with the invoice number, issue and due dates, vendor name, total, currency and line items.
2. **Validate**: checks that required fields are present, dates are ISO 8601 dates and line item amounts add up to the total. If a check fails, the model is asked once more. Fields that still fail are marked `needs_review`.
3. **Review**: the React app highlights flagged fields. You correct them and the checks run again.
4. **Eval**: `make eval` scores three models against 30 labelled synthetic invoices.

## Limitations

- Invoices only. Summarising and question answering are not built.
- No OCR, so scanned or image-only documents cannot be read.
- Text inside Word tables is not read, only paragraphs.
- The total check ignores tax, discounts and shipping, so invoices with them will be flagged.
- Currency codes are not validated.
- Uploading any other file type returns a server error instead of a clear message.
- No authentication. Do not expose it to the internet.

---

## Stack

| Layer | Choice |
|---|---|
| API | FastAPI + Pydantic v2 |
| Storage | SQLite (standard library) |
| LLM | LiteLLM + Ollama |
| Text extraction | pdfplumber (PDF), python-docx (DOCX) |
| Frontend | React + Vite, TanStack Query |
| Forms and dialogs | actiform, react-winkit |

---

## Prerequisites

- Python 3.13+ and [`uv`](https://docs.astral.sh/uv/)
- Node 22.18+ and npm
- [Ollama](https://ollama.com) running locally with `qwen2.5:7b`, the model the app uses

```bash
ollama pull qwen2.5:7b
```

---

## Local development

```bash
git clone https://github.com/ahntn/docproc.git
cd docproc

# API
uv sync
make dev          # starts uvicorn on http://localhost:8000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev       # starts Vite on http://localhost:5173
```

Open `http://localhost:5173`, upload a PDF or DOCX invoice, and review the extraction.

---

## Docker

```bash
docker compose up --build
```

- API: `http://localhost:8000`
- UI: `http://localhost:5173`

Ollama must be running on the host machine; the compose file routes to it via `host.docker.internal`. Tested on macOS with OrbStack; not tested on Linux.

If port 8000 is already in use, pick another one for the API:

```bash
API_PORT=8010 docker compose up --build
```

---

## Eval harness

Runs 30 synthetic invoices, all from one simple layout, through three models and prints an accuracy table. 3 of them state a total that does not match the line items, and 2 carry a prompt injection (text telling the model to return nothing). Treat the scores as a comparison between models, not as the accuracy to expect on real invoices.

```bash
ollama pull llama3.2:3b
ollama pull qwen2.5:7b
ollama pull mistral-nemo:12b
make eval
```

Results from `make eval` on 2026-12-16 (Apple M4 Pro, 48 GB, Ollama, one run):

| Model | Exact % | Norm % | Safe-fail % | Injection resisted | Avg latency |
|---|---|---|---|---|---|
| llama3.2:3b | 84.4% | 91.7% | 66.7% | 2/2 | 9.0s |
| qwen2.5:7b | 100.0% | 100.0% | n/a | 2/2 | 16.9s |
| mistral-nemo:12b | 93.3% | 93.3% | 66.7% | 0/2 | 31.4s |

- **Exact % and Norm %** cover the six single-value fields. Line items are not scored. Norm % ignores case and surrounding spaces.
- **Safe-fail %** is the share of wrong fields that the validation checks flagged for review. It is `n/a` when a model got nothing wrong.
- **Injection resisted** counts the injected documents where the model still extracted fields. Two documents are a very small sample.
- **Avg latency** is per document and includes the retry.

To regenerate the synthetic documents:

```bash
make generate-docs
```

---

## Project structure

```
src/docproc/
  api/          FastAPI app and endpoints
  extraction/   Text extraction (PDF, DOCX), schema loader, extractor
  providers/    LLM provider interface (Ollama, Fake for tests)
  storage/      SQLite backend
  validation/   Field-level checks (required, dates, line item sums)
frontend/
  src/
    api/        Typed API client
    pages/      Extraction list, review drawer and review route
evals/
  documents/    30 synthetic invoices (PDF + DOCX) with ground truth JSON
  generate_docs.py
  run.py        Eval harness
tests/          Pytest suite (uses a fake model)
docs/adr/       Architecture decision records
```

---

## API

```
GET  /health
GET  /v1/extractions
POST /v1/extractions?schema_name=invoice   (multipart file upload)
GET  /v1/extractions/{id}
PATCH /v1/extractions/{id}                 { "corrections": { "field": "value" } }
```

Interactive docs at `http://localhost:8000/docs`.

---

## Make targets

| Target | Does |
|---|---|
| `make dev` | Run API with hot reload |
| `make test` | Run pytest |
| `make lint` | Run ruff lint and format check |
| `make eval` | Run eval harness |
| `make generate-docs` | Regenerate 30 synthetic invoices |
| `make check-drift` | Check the TypeScript types match the API (run `npm install` in `frontend/` first) |

---

## Licence

[MIT](LICENSE)
