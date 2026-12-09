from pathlib import Path

import yaml
from pydantic import BaseModel


class FieldSchema(BaseModel):
    name: str
    type: str
    required: bool = False
    description: str = ""
    items: list["FieldSchema"] | None = None


class DocumentSchema(BaseModel):
    name: str
    version: str
    description: str
    fields: list[FieldSchema]
    validations: list[str] = []


def load_schema(name: str) -> DocumentSchema:
    path = Path(__file__).parent / "schemas" / f"{name}.yaml"
    with open(path) as f:
        data = yaml.safe_load(f)
    return DocumentSchema(**data)
