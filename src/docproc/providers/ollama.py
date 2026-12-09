import json

import litellm

from docproc.extraction.schema_loader import DocumentSchema


class OllamaProvider:
    def __init__(self, model: str = "ollama/qwen2.5:7b") -> None:
        self.model = model

    def extract(self, text: str, schema: DocumentSchema) -> dict:
        field_list = "\n".join(
            f"- {f.name} ({f.type}): {f.description}"
            for f in schema.fields
        )

        prompt = f"Extract the following fields from the document as JSON:\n{field_list}\n\nDocument:\n{text}"

        response = litellm.completion(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )

        result_text = response.choices[0].message.content

        return json.loads(result_text)


