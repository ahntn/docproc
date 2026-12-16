from dataclasses import dataclass
from datetime import date

from docproc.extraction.schema_loader import DocumentSchema


@dataclass
class FieldResult:
    value: object
    confidence: float = 1.0
    needs_review: bool = False
    reason: str = ""


DATE_FIELDS = {"issue_date", "due_date"}


def check_dates_are_valid(fields: dict) -> dict[str, FieldResult]:
    results = {}

    for field_name in DATE_FIELDS:
        value = fields.get(field_name)
        if value is None:
            continue
        try:
            date.fromisoformat(value)
            results[field_name] = FieldResult(value=value)
        except ValueError:
            results[field_name] = FieldResult(
                value=value, confidence=0.0, needs_review=True, reason="Invalid date"
            )

    return results


def check_line_items_sum(fields: dict) -> dict[str, FieldResult]:
    """
    If line_items and total_amount are both present,
    verify that sum of line_items[].subtotal == total_amount.
    If they don't match, mark total_amount needs_review.
    """
    results = {}
    line_items = fields.get("line_items")
    total_amount = fields.get("total_amount")

    if line_items is not None and total_amount is not None:
        try:
            total_float = float(total_amount)
            sub_total = sum(
                float(item.get("subtotal") or item.get("amount") or 0)
                for item in line_items
                if isinstance(item, dict)
            )
            if abs(total_float - sub_total) > 0.01:
                results["total_amount"] = FieldResult(
                    value=total_amount,
                    needs_review=True,
                    reason="Line items do not sum to total",
                )
        except (TypeError, ValueError):
            results["total_amount"] = FieldResult(
                value=total_amount,
                needs_review=True,
                reason="Could not validate total (type error)",
            )

    return results


def check_required_fields(
    fields: dict, schema: DocumentSchema
) -> dict[str, FieldResult]:
    """Flag every required field that is absent or empty. Zero counts as a value."""
    return {
        field.name: FieldResult(
            value=None,
            confidence=0.0,
            needs_review=True,
            reason="Missing required field",
        )
        for field in schema.fields
        if field.required and fields.get(field.name) in (None, "")
    }
