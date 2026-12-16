# docproc

Extracts structured data from PDF and Word invoices with a local LLM, validates it, and lets a person review flagged fields in a React UI. Python (FastAPI) back end, React front end.

## Local context

If `AGENTS.local.md` exists in this folder, read it before starting work. It is a private file on the maintainer's machine and is never committed. Contributors can ignore this section.

## Read first

- `README.md`: setup, API and project structure
- `PRODUCT.md` and `DESIGN.md`: purpose and UI design
- `docs/adr/`: decisions and their reasons
- `LEARNING.md`: the owner's Python learning log

## Rules

- The owner is learning Python with this project. Explain new concepts, and keep code simple enough for him to explain every file.
- Work in milestones. Stop after each one with tests passing and wait for review.
- Numbers in the README come only from `make eval`, with the machine stated.
- Use local or free models by default. Tests use the fake provider, never a real model.
- Use `uv` for Python. The front end uses `npm`.
- After an API change, run `make check-drift` so the TypeScript client stays in step.

## Commands

```bash
make dev         # API on port 8000
make test        # pytest
make lint        # ruff
make eval        # needs Ollama and the models
make check-drift # client against the OpenAPI spec
```
