# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: a developer or ML engineer evaluating and iterating on a document extraction pipeline. They upload invoices, inspect extracted fields, check validation flags, and compare model accuracy. They care about signal clarity — which fields were wrong, why, and what the model confidence looks like — not data-entry ergonomics.

## Product Purpose

docproc-ai extracts structured fields from PDF and DOCX invoices using a local LLM (Ollama), validates the results with rule-based checks, flags suspicious fields for review, and lets the user correct them. It also runs a reproducible eval harness across multiple models and surfaces per-model accuracy metrics.

## Positioning

A self-hosted, free-to-run extraction pipeline with an eval harness and human-in-the-loop review — no paid API required, no data leaves the machine.

## Operating Context

Run locally during development or evaluation. The developer switches between the terminal (running evals, uploading test docs) and the browser UI (inspecting extractions, correcting flags). Session durations are short and task-focused: upload → inspect → correct or dismiss.

## Capabilities and Constraints

- Upload PDF or DOCX; schema fixed to invoice for now
- Fields: invoice_number, issue_date, due_date, vendor_name, total_amount, currency, line_items
- Validation: date format, line items sum vs. total_amount
- Flagged fields shown with needs_review indicator; user submits corrections via form
- Corrections re-run validation; needs_review cleared when checks pass
- Extraction list persists across reloads via SQLite
- No auth, no multi-user, no mobile requirement

## Brand Commitments

No existing brand. Clean slate — choose a direction that fits a developer-facing extraction tool.

## Evidence on Hand

- 30 synthetic invoices with ground truth JSON at evals/documents/invoices/
- Eval results: qwen2.5:7b 100% exact accuracy, llama3.2:3b 85.6%, mistral-nemo:12b 93.3%
- Working React UI at frontend/src/

## Product Principles

1. Signal over decoration — the developer needs to see what's wrong immediately
2. Density without clutter — compact, scannable; this is a tool not a consumer app
3. Confidence in state — every extraction is clearly clean, flagged, or corrected
