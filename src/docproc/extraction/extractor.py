from docproc.extraction.schema_loader import DocumentSchema
from docproc.providers.base import LLMProvider
from docproc.validation.checks import (
    FieldResult,
    check_dates_are_valid,
    check_line_items_sum,
)


def run_checks(fields: dict) -> dict[str, FieldResult]:
    """Run all validation check and merge results"""
    results = {}
    results.update(check_dates_are_valid(fields))
    results.update(check_line_items_sum(fields))

    return results

def extract(text: str, schema: DocumentSchema, provider: LLMProvider) -> dict:
    # 1. First attempt
    fields = provider.extract(text, schema)
    checks = run_checks(fields)

    # 2. If any field needs review, retry once with error feedback
    flagged = {k: v for k, v in checks.items() if v.needs_review}
    if flagged:
        feedback = "\n".join(
            f"- {k}: {v.reason}" for k, v in flagged.items()
        )

        fields = provider.extract(f"{text}\n\nCorrection needed:\n{feedback}", schema)
        checks = run_checks(fields)

    # 3. Merge check results into fields
    for field_name, result in checks.items():
        fields[f"{field_name}__needs_review"] = result.needs_review
        fields[f"{field_name}__reason"] = result.reason

    return fields