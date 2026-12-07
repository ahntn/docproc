from pathlib import Path

from docx import Document


def extract_text(path: Path) -> str:
    doc = Document(path)

    return "\n".join(para.text for para in doc.paragraphs if para.text != "")