from pathlib import Path

import pdfplumber
from docx import Document


def extract_text(path: Path) -> str:
    doc = Document(path)

    return "\n".join(para.text for para in doc.paragraphs if para.text != "")


def extract_text_pdf(path: Path) -> str:
    with pdfplumber.open(path) as reader:
        return "\n".join(page.extract_text() or "" for page in reader.pages)
