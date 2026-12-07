from docx import Document

from docproc.extraction.text import extract_text


def test_extract_text_from_docx(tmp_path):
    doc = Document()
    doc.add_paragraph("Hello world")
    doc.save(tmp_path / "sample.docx")

    result = extract_text(tmp_path / "sample.docx")

    assert "Hello" in result
