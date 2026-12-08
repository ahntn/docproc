from docx import Document
from fpdf import FPDF

from docproc.extraction.text import extract_text
from docproc.extraction.text import extract_text_pdf


def test_extract_text_from_docx(tmp_path):
    doc = Document()
    doc.add_paragraph("Hello world")
    doc.save(tmp_path / "sample.docx")

    result = extract_text(tmp_path / "sample.docx")

    assert "Hello" in result

def test_extract_text_from_pdf(tmp_path):
    pdf = FPDF()

    pdf.add_page()
    pdf.set_font("Helvetica", size=12)
    pdf.cell(text="Hello world")
    pdf.output(tmp_path / "sample.pdf")

    result = extract_text_pdf(tmp_path / "sample.pdf")

    assert "Hello" in result