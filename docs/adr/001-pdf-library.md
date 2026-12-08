# ADR 001: PDF extraction library

**Date:** 2026-12-09  
**Status:** Accepted

## Context

We need to extract plain text from PDF documents (invoices, bank statements, forms).
Two candidates: `pypdf` and `pdfplumber`.

## Decision

Use **pdfplumber**.

## Reasoning

| | pypdf | pdfplumber |
|---|---|---|
| Layout awareness | No | Yes (column positions, tables) |
| Table extraction | No | Yes |
| Returns None for image pages | No (empty string) | Yes (must guard) |
| Dependencies | Minimal | pdfminer-six, pypdfium2 |

For structured document extraction (invoices with line-item tables, bank statements
with columnar data), pdfplumber's layout awareness produces cleaner text that the
LLM can parse more reliably. The extra dependencies are acceptable.

## Consequences

- `page.extract_text()` can return `None`; callers must guard with `or ""`.
- Image-only PDFs (scanned documents without embedded text) return empty strings.
  OCR is out of scope for this project; such documents will fail extraction cleanly.
