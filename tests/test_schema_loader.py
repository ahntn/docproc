from docproc.extraction.schema_loader import load_schema


def test_load_invoice_schema():
    schema = load_schema("invoice")

    assert schema.name == "invoice"

    assert any(f.name == "total_amount" for f in schema.fields)

    assert "line_items_sum_equals_total" in schema.validations
