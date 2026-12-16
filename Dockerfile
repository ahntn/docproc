FROM python:3.13-slim

WORKDIR /app

RUN pip install uv

# uv installs docproc itself, so it needs the README and source first
COPY pyproject.toml uv.lock README.md ./
COPY src/ src/
RUN uv sync --frozen --no-dev

ENV PYTHONPATH=/app/src
EXPOSE 8000

CMD ["uv", "run", "--no-dev", "uvicorn", "docproc.api.main:app", "--host", "0.0.0.0", "--port", "8000"]
