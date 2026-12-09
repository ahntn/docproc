from typing import Protocol

from docproc.extraction.schema_loader import DocumentSchema


class LLMProvider(Protocol):
    def extract(self, text: str, schema: DocumentSchema) -> dict:
        ...