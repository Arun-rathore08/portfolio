"""Synthetic mixed-PDF text-layer check. No real documents or network needed.
Requires PyMuPDF, Poppler pdftotext, and Tesseract with English data.
Optional --engine ocrmypdf requires OCRmyPDF and its dependencies.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path
import fitz


def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout


def extract(path, page):
    return " ".join(run("pdftotext", "-f", str(page), "-l", str(page), str(path), "-").split())


def check(engine):
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        image, original, output = (root / name for name in ("scan.png", "original.pdf", "searchable.pdf"))
        with fitz.open() as scan:
            page = scan.new_page(width=432, height=216)
            page.insert_text((36, 64), "Delivery reference", fontsize=24)
            page.insert_text((36, 110), "DEL-7024", fontsize=24)
            page.get_pixmap(dpi=300, alpha=False).save(image)
        with fitz.open() as document:
            document.new_page(width=432, height=216).insert_text((36, 64), "Dispatch summary", fontsize=24)
            page = document.new_page(width=432, height=216)
            page.insert_image(page.rect, filename=str(image))
            document.save(original)
        if engine == "ocrmypdf":
            run("ocrmypdf", "--skip-text", "-l", "eng", str(original), str(output))
        else:
            prefix = root / "recognized"
            run("tesseract", str(image), str(prefix), "-l", "eng", "--dpi", "300", "pdf")
            with fitz.open(original) as source, fitz.open(str(prefix) + ".pdf") as recognized, fitz.open() as result:
                result.insert_pdf(source, from_page=0, to_page=0)
                result.insert_pdf(recognized)
                result.save(output)
        before = [extract(original, n) for n in (1, 2)]
        after = [extract(output, n) for n in (1, 2)]
        with fitz.open(output) as result:
            pages = len(result)
        assert before == ["Dispatch summary", ""], before
        assert after == ["Dispatch summary", "Delivery reference DEL-7024"], after
        assert pages == 2, pages
        return {"engine": engine, "before": before, "after": after, "outputPages": pages, "passed": True}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--engine", choices=("tesseract", "ocrmypdf"), default="tesseract")
    print(json.dumps(check(parser.parse_args().engine), indent=2))
