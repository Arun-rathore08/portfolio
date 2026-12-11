"""Synthetic PDF inspection corpus; reference checks, not PDF Proof execution."""
import argparse
import json
from pathlib import Path
import pymupdf

MARK = 'SYNTHETIC-CHECK-4271'
CHANNELS = ('page_text', 'info', 'xmp', 'annotation', 'form_value', 'attachment_name', 'link_uri')


def make(path, channels):
    with pymupdf.open() as doc:
        page = doc.new_page(width=480, height=240)
        page.insert_text((36, 42), 'Synthetic PDF inspection fixture', fontsize=16)
        page.insert_text((36, 70), 'Public total: 100', fontsize=12)
        if 'page_text' in channels:
            page.insert_text((36, 96), MARK, fontsize=11)
        if 'info' in channels:
            doc.set_metadata({'title': MARK})
        if 'xmp' in channels:
            doc.set_xml_metadata('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:description>'+MARK+'</dc:description></rdf:Description></rdf:RDF></x:xmpmeta>')
        if 'annotation' in channels:
            page.add_text_annot((36, 120), MARK)
        if 'form_value' in channels:
            widget = pymupdf.Widget()
            widget.field_name = 'review_note'
            widget.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT
            widget.rect = pymupdf.Rect(36, 150, 400, 174)
            widget.field_value = MARK
            page.add_widget(widget)
        if 'attachment_name' in channels:
            doc.embfile_add(MARK+'.txt', b'Public synthetic attachment')
        if 'link_uri' in channels:
            page.insert_text((36, 210), 'Example link (not a live service)', fontsize=10)
            page.insert_link({'kind': pymupdf.LINK_URI, 'from': pymupdf.Rect(36,198,300,214), 'uri':'https://example.invalid/'+MARK})
        doc.save(path, garbage=4, deflate=True)


def inspect(path):
    with pymupdf.open(path) as doc:
        pages = list(doc)
        fields = {
            'page_text': any(MARK in p.get_text() for p in pages),
            'info': any(MARK in str(v) for v in doc.metadata.values()),
            'xmp': MARK in (doc.get_xml_metadata() or ''),
            'annotation': any(MARK in str(a.info.get('content','')) for p in pages for a in (p.annots() or [])),
            'form_value': any(MARK in str(w.field_value) for p in pages for w in (p.widgets() or [])),
            'attachment_name': any(MARK in n for n in doc.embfile_names()),
            'link_uri': any(MARK in str(l.get('uri','')) for p in pages for l in p.get_links()),
        }
        assert any('Public total: 100' in p.get_text() for p in pages)
    return [c for c in CHANNELS if fields[c]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=Path('pdf-inspection-fixtures'))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    cases = [('clean', ())] + [(c, (c,)) for c in CHANNELS] + [('combined', CHANNELS)]
    results = []
    for name, expected in cases:
        path = args.out / (name+'.pdf')
        make(path, expected)
        actual = inspect(path)
        # The reference extractor includes visible widget appearances in page text.
        expected_hits = [c for c in CHANNELS if c in expected or (c == 'page_text' and 'form_value' in expected)]
        assert actual == expected_hits, (name, expected_hits, actual)
        results.append({'file': path.name, 'seeded': list(expected), 'expected': expected_hits, 'observed': actual, 'pass': True})
    report = {'engine':'PyMuPDF '+pymupdf.VersionBind, 'cases':results, 'channel_assertions':len(cases)*len(CHANNELS), 'scope':'Reference parser fixture validation only; PDF Proof not executed. No embedded-content, OCR, prior revision, malformed PDF or accessibility certification.'}
    (args.out/'manifest.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
