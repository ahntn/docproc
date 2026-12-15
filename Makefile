.PHONY: test dev lint check-drift eval generate-docs

test:
	uv run pytest -v

dev:
	uv run uvicorn docproc.api.main:app --reload

lint:
	uv run ruff check src tests
	uv run ruff format --check src tests

check-drift:
	bash scripts/check_client_drift.sh

generate-docs:
	uv run python evals/generate_docs.py

eval:
	uv run python evals/run.py
