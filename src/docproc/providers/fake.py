from docproc.extraction.schema_loader import DocumentSchema


class FakeProvider:
    def extract(self, text: str, schema: DocumentSchema) -> dict:
        return {
            "invoice_number": "INV-0001",
            "total_amount": "100.00",
            "issue_date": "2024-01-15",
            "vendor_name": "Acme Corp",
        }
