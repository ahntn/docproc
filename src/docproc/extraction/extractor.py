from docproc.extraction.schema_loader import DocumentSchema
from docproc.providers.base import LLMProvider
from docproc.validation.checks import (
    FieldResult,
    check_dates_are_valid,
    check_line_items_sum,
    check_required_fields,
)


def run_checks(fields: dict, schema: DocumentSchema) -> dict[str, FieldResult]:
    """Run all validation check and merge results"""
    results = {}
    results.update(check_dates_are_valid(fields))
    results.update(check_line_items_sum(fields))
    # Last, so that "missing" wins over other complaints about an empty value
    results.update(check_required_fields(fields, schema))

    return results


def merge_checks(fields: dict, checks: dict[str, FieldResult]) -> None:
    """Store each check result next to its field."""
    for field_name, result in checks.items():
        # A missing field needs a key too, or the review screen has nothing to show
        fields.setdefault(field_name, None)
        fields[f"{field_name}__needs_review"] = result.needs_review
        fields[f"{field_name}__reason"] = result.reason


def extract(text: str, schema: DocumentSchema, provider: LLMProvider) -> dict:
    # 1. First attempt
    fields = provider.extract(text, schema)
    checks = run_checks(fields, schema)

    # 2. If any field needs review, retry once with error feedback
    flagged = {k: v for k, v in checks.items() if v.needs_review}
    if flagged:
        feedback = "\n".join(f"- {k}: {v.reason}" for k, v in flagged.items())

        fields = provider.extract(f"{text}\n\nCorrection needed:\n{feedback}", schema)
        checks = run_checks(fields, schema)

    # 3. Merge check results into fields
    merge_checks(fields, checks)

    return fields
