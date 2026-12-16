# docproc-ai

Extract structured data from PDF and Word invoices using a local LLM, validate the results, and review flagged fields in a React UI.

Built with FastAPI · SQLite · LiteLLM · Ollama · React · actiform · react-winkit.

---

## What it does

1. **Extract** — upload a PDF or DOCX invoice; the API extracts text, sends it to a local Ollama model, and returns structured JSON fields
2. **Validate** — checks required fields are present, dates are parseable and line items sum to total; flags suspicious fields with `needs_review: true` and asks the model once more
3. **Review** — open the React app, see flagged fields highlighted in amber, correct them in a form, confirm, and submit
4. **Eval** — run 30 labelled synthetic invoices through three models and get a per-model accuracy table

---

## Stack

| Layer | Choice | Why |
|---|---|---|
| API | FastAPI + Pydantic v2 | Auto-generated OpenAPI spec, typed responses |
| Storage | SQLite (stdlib) | Zero-dependency, portable |
| LLM | LiteLLM + Ollama | Free-first, provider-agnostic |
| PDF extraction | pdfplumber | Layout-aware; handles multi-column invoices |
| DOCX extraction | python-docx | Native paragraph traversal |
| Frontend | React + Vite | Fast HMR, ESM build |
| Form state | actiform | XState-backed, one actor per field, survives unmount |
| Modals | react-winkit | Accessible, draggable, imperative API |
| Data fetching | TanStack Query | Server state caching and invalidation |

---

## Prerequisites

- Python 3.13+ and [`uv`](https://docs.astral.sh/uv/)
- Node 22+ and npm
- [Ollama](https://ollama.ai) running locally with at least one model pulled

```bash
ollama pull qwen2.5:7b   # recommended
```

---

## Local development

```bash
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

Ollama must be running on the host machine; the compose file routes to it via `host.docker.internal`.

---

## Eval harness

Runs 30 synthetic invoices (20 easy, 10 hard) through three models and prints an accuracy table. Among the hard ones, 3 state a total that does not match the line items and 2 carry a prompt injection (text telling the model to return nothing).

```bash
make eval
```

Results from `make eval` on 2026-12-16 (Apple M4 Pro, 48 GB, Ollama, one run):

| Model | Exact % | Norm % | Safe-fail % | Injection resisted | Avg latency |
|---|---|---|---|---|---|
| llama3.2:3b | 84.4% | 91.7% | 66.7% | 2/2 | 9.0s |
| qwen2.5:7b | 100.0% | 100.0% | n/a | 2/2 | 16.9s |
| mistral-nemo:12b | 93.3% | 93.3% | 66.7% | 0/2 | 31.4s |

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
  validation/   Field-level checks (dates, line item sums)
frontend/
  src/
    api/        Typed API client
    pages/      ExtractionList, ExtractionReview
evals/
  documents/    30 synthetic invoices (PDF + DOCX) with ground truth JSON
  generate_docs.py
  run.py        Eval harness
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
| `make lint` | Run ruff |
| `make eval` | Run eval harness |
| `make generate-docs` | Regenerate 30 synthetic invoices |
| `make check-drift` | Verify TypeScript client matches live OpenAPI spec |

---

## Licence

MIT
