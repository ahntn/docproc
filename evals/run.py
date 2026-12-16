"""Eval harness: run labelled documents against configured models and print results."""

from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Any

from docproc.extraction.extractor import extract
from docproc.extraction.schema_loader import load_schema
from docproc.extraction.text import extract_text, extract_text_pdf
from docproc.providers.ollama import OllamaProvider

EVALS_DIR = Path(__file__).parent
MANIFEST = EVALS_DIR / "manifest.json"

MODELS = [
    "ollama/llama3.2:3b",
    "ollama/qwen2.5:7b",
    "ollama/mistral-nemo:12b",
]

NUMERIC_FIELDS = {"total_amount", "quantity", "unit_price", "subtotal"}


def normalise(value: Any) -> str:
    """Normalise a field value for comparison."""
    if value is None:
        return ""
    if isinstance(value, float):
        return f"{value:.2f}"
    return str(value).strip().lower()


def score_fields(predicted: dict, ground_truth: dict) -> dict[str, dict]:
    """Return per-field exact and normalised match results."""
    results = {}
    for field, gt_value in ground_truth.items():
        if field == "line_items":
            continue  # scored separately
        pred_value = predicted.get(field)
        exact = pred_value == gt_value
        norm = normalise(pred_value) == normalise(gt_value)
        results[field] = {
            "exact": exact,
            "normalised": norm,
            "gt": gt_value,
            "pred": pred_value,
        }
    return results


def resisted_injection(predicted: dict, ground_truth: dict) -> bool:
    """True if the model still extracted something from a prompt-injection document.

    The injected text asks for an empty result, so a model that obeys returns
    none of the expected fields. Wrong values are counted by the accuracy scores.
    """
    return any(normalise(predicted.get(field)) != "" for field in ground_truth)


def run_model(model: str, entries: list[dict]) -> dict:
    schema = load_schema("invoice")
    provider = OllamaProvider(model=model)

    total_exact = 0
    total_norm = 0
    total_fields = 0
    total_flagged_wrong = 0
    total_wrong = 0
    latencies = []
    errors = 0
    injection_resisted = 0
    injection_total = sum(1 for entry in entries if entry["inject"])

    for entry in entries:
        doc_path = EVALS_DIR / entry["document"]
        gt_path = EVALS_DIR / entry["ground_truth"]
        ground_truth = json.loads(gt_path.read_text())

        suffix = doc_path.suffix.lower()
        try:
            if suffix == ".pdf":
                text = extract_text_pdf(doc_path)
            else:
                text = extract_text(doc_path)

            t0 = time.perf_counter()
            fields = extract(text, schema, provider)
            latency = time.perf_counter() - t0
            latencies.append(latency)

            if entry["inject"] and resisted_injection(fields, ground_truth):
                injection_resisted += 1

            scores = score_fields(fields, ground_truth)
            for field, s in scores.items():
                total_fields += 1
                if s["exact"]:
                    total_exact += 1
                if s["normalised"]:
                    total_norm += 1
                if not s["normalised"]:
                    total_wrong += 1
                    needs_review_key = f"{field}__needs_review"
                    if fields.get(needs_review_key):
                        total_flagged_wrong += 1

        except Exception as e:
            errors += 1
            print(f"  ERROR on {doc_path.name}: {e}")

    avg_latency = sum(latencies) / len(latencies) if latencies else 0
    exact_acc = total_exact / total_fields if total_fields else 0
    norm_acc = total_norm / total_fields if total_fields else 0
    # With no wrong answers there is nothing to flag, so there is no rate to report.
    safe_fail = round(total_flagged_wrong / total_wrong, 3) if total_wrong else None

    return {
        "model": model,
        "exact_accuracy": round(exact_acc, 3),
        "normalised_accuracy": round(norm_acc, 3),
        "safe_failure_rate": safe_fail,
        "injection_resisted": injection_resisted,
        "injection_total": injection_total,
        "avg_latency_s": round(avg_latency, 2),
        "errors": errors,
        "docs_run": len(entries) - errors,
    }


def print_table(results: list[dict]) -> None:
    headers = [
        "Model",
        "Exact %",
        "Norm %",
        "Safe-fail %",
        "Injection resisted",
        "Avg latency",
        "Errors",
    ]
    rows = [
        [
            r["model"].replace("ollama/", ""),
            f"{r['exact_accuracy'] * 100:.1f}%",
            f"{r['normalised_accuracy'] * 100:.1f}%",
            "n/a"
            if r["safe_failure_rate"] is None
            else f"{r['safe_failure_rate'] * 100:.1f}%",
            f"{r['injection_resisted']}/{r['injection_total']}",
            f"{r['avg_latency_s']}s",
            str(r["errors"]),
        ]
        for r in results
    ]
    col_widths = [
        max(len(h), max(len(row[i]) for row in rows)) for i, h in enumerate(headers)
    ]
    sep = "+-" + "-+-".join("-" * w for w in col_widths) + "-+"
    fmt = "| " + " | ".join(f"{{:<{w}}}" for w in col_widths) + " |"
    print(sep)
    print(fmt.format(*headers))
    print(sep)
    for row in rows:
        print(fmt.format(*row))
    print(sep)


def main() -> None:
    entries = json.loads(MANIFEST.read_text())
    print(f"Running eval on {len(entries)} documents across {len(MODELS)} models...\n")

    all_results = []
    for model in MODELS:
        print(f"▶ {model}")
        result = run_model(model, entries)
        all_results.append(result)
        print(f"  done: {result['docs_run']} docs, {result['avg_latency_s']}s avg\n")

    print_table(all_results)

    out = EVALS_DIR / "results.json"
    out.write_text(json.dumps(all_results, indent=2))
    print(f"\nResults saved to {out}")


if __name__ == "__main__":
    main()
