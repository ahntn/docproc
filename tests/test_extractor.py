from docproc.extraction.extractor import extract
from docproc.extraction.schema_loader import DocumentSchema, load_schema
from docproc.providers.fake import FakeProvider


class RetryFakeProvider(FakeProvider):
    def __init__(self):
        self.retry_counter = 0

    def extract(self, text: str, schema: DocumentSchema) -> dict:
        if self.retry_counter == 1:
            return {"issue_date": "2024-01-15", "total_amount": "100.00"}
        self.retry_counter += 1
        return {"issue_date": "not-a-date", "total_amount": "100.00"}


def test_extract():
    schema = load_schema("invoice")
    provider = RetryFakeProvider()

    data = extract("some text", schema, provider)

    assert provider.retry_counter == 1

    print(data)
    assert data["issue_date__needs_review"] == False
