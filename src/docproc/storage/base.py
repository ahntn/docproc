from dataclasses import dataclass
from typing import Protocol


@dataclass
class Extraction:
    id: str
    schema_name: str
    filename: str
    fields: dict
    created_at: str


class StorageBackend(Protocol):
    def save(self, extraction: Extraction) -> None: ...
    def get(self, id: str) -> Extraction | None: ...
    def list_all(self) -> list[Extraction]: ...
    def update(self, id: str, correction: dict) -> Extraction | None: ...
