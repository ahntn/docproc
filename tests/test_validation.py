import pytest

from docproc.extraction.schema_loader import load_schema
from docproc.validation.checks import (
    check_dates_are_valid,
    check_line_items_sum,
    check_required_fields,
)


def test_valid_date_passes():
    result = check_dates_are_valid({"issue_date": "2024-01-15"})
    assert result["issue_date"].needs_review == False


def test_invalid_date_needs_review():
    result = check_dates_are_valid({"issue_date": "not-a-date"})
    assert result["issue_date"].needs_review == True


def test_line_items_sum_matches():
    # sum of subtotals == total_amount → no needs_review
    fields = {
        "total_amount": 100.00,
        "line_items": [
            {"subtotal": 60.00},
            {"subtotal": 40.00},
        ],
    }
    result = check_line_items_sum(fields)
    # total_amount should NOT be in results (nothing flagged)
    assert "total_amount" not in result


def test_line_items_sum_mismatch_needs_review():
    # sum of subtotals != total_amount → needs_review
    fields = {
        "total_amount": 100.00,
        "line_items": [
            {"subtotal": 60.00},
            {"subtotal": 41.00},
        ],
    }
    result = check_line_items_sum(fields)
    # total_amount should be in results (nothing flagged)
    assert "total_amount" in result


@pytest.mark.parametrize("value", [None, ""])
def test_empty_required_field_needs_review(value: str | None) -> None:
    result = check_required_fields({"vendor_name": value}, load_schema("invoice"))

    assert result["vendor_name"].needs_review is True


def test_zero_is_not_a_missing_value() -> None:
    result = check_required_fields({"total_amount": 0}, load_schema("invoice"))

    assert "total_amount" not in result


def test_optional_field_may_be_missing() -> None:
    result = check_required_fields({}, load_schema("invoice"))

    assert "due_date" not in result
