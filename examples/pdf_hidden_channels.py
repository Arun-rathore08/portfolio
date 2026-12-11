"""Synthetic PDF release check; not a universal privacy certification."""
from pathlib import Path
from tempfile import TemporaryDirectory
import pymupdf

PAGE = 'DEMO-ACCOUNT-0123'
META = 'DEMO-METADATA-0456'
ATTACH = b'DEMO-ATTACHMENT-0789'


def inspect(path):
    with pymupdf.open(path) as doc:
        return (
            any(PAGE in page.get_text() for page in doc),
            any(META in str(value) for value in doc.metadata.values()),
            any(ATTACH in doc.embfile_get(name) for name in doc.embfile_names()),
            any('Public total: 100' in page.get_text() for page in doc),
        )


def main():
    with TemporaryDirectory() as folder:
        root = Path(folder)
        original, redacted, clean = [root / name for name in ('original.pdf', 'redacted.pdf', 'clean.pdf')]
        with pymupdf.open() as doc:
            page = doc.new_page()
            page.insert_text((50, 60), PAGE)
            page.insert_text((50, 100), 'Public total: 100')
            doc.set_metadata({'title': META})
            doc.embfile_add('synthetic.txt', ATTACH)
            doc.save(original)
        with pymupdf.open(original) as doc:
            page = doc[0]
            rects = page.search_for(PAGE)
            assert len(rects) == 1
            page.add_redact_annot(rects[0], fill=(0, 0, 0))
            page.apply_redactions()
            doc.save(redacted, garbage=4, deflate=True)
        with pymupdf.open(redacted) as doc:
            doc.set_metadata({})
            for name in doc.embfile_names():
                doc.embfile_del(name)
            doc.save(clean, garbage=4, deflate=True)
        expected = [(True, True, True, True), (False, True, True, True), (False, False, False, True)]
        for path, wanted in zip((original, redacted, clean), expected):
            actual = inspect(path)
            assert actual == wanted, (path.name, actual, wanted)
            print(path.name, actual)
        print('PASS: native page text, standard metadata, named embedded file; public text preserved')


if __name__ == '__main__':
    main()
