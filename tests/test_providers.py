from docproc.extraction.schema_loader import load_schema
from docproc.providers.fake import FakeProvider


def test_fake_provider():
    schema = load_schema("invoice")

    provider = FakeProvider()
    invoice = provider.extract("some text", schema)

    assert invoice["invoice_number"] == "INV-0001"
