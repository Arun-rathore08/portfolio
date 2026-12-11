"""Synthetic PDF metadata inspection; not a sanitization or forensic tool."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import shutil
import pymupdf
from pypdf import PdfReader

XMP = '''<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:creator><rdf:Seq><rdf:li>DEMO-XMP-AUTHOR</rdf:li></rdf:Seq></dc:creator>
</rdf:Description></rdf:RDF></x:xmpmeta>'''

def inspect(path):
    reader = PdfReader(path)
    return ((reader.metadata.author or '') if reader.metadata else '',
            reader.xmp_metadata.dc_creator if reader.xmp_metadata else [],
            b'DEMO-INFO-AUTHOR' in path.read_bytes())

def main():
    with TemporaryDirectory() as tmp:
        original = Path(tmp) / 'original.pdf'
        edited = Path(tmp) / 'incremental.pdf'
        rewritten = Path(tmp) / 'rewritten.pdf'
        with pymupdf.open() as doc:
            doc.new_page().insert_text((50, 50), 'Synthetic public text')
            doc.set_metadata({'author': 'DEMO-INFO-AUTHOR'})
            doc.set_xml_metadata(XMP)
            doc.save(original)
        shutil.copyfile(original, edited)
        with pymupdf.open(edited) as doc:
            doc.set_metadata({'author': ''})
            doc.saveIncr()
        with pymupdf.open(edited) as doc:
            doc.del_xml_metadata()
            doc.save(rewritten, garbage=4, deflate=True)
        expected = [('DEMO-INFO-AUTHOR', ['DEMO-XMP-AUTHOR'], True),
                    ('', ['DEMO-XMP-AUTHOR'], True), ('', [], False)]
        for path, wanted in zip((original, edited, rewritten), expected):
            actual = inspect(path)
            print(path.name, actual)
            assert actual == wanted, (actual, wanted)
            with pymupdf.open(path) as doc:
                assert 'Synthetic public text' in doc[0].get_text()
        if shutil.which('pdfinfo'):
            result = subprocess.run(['pdfinfo', '-meta', str(edited)], capture_output=True, text=True, check=True)
            assert 'DEMO-XMP-AUTHOR' in result.stdout
            print('pdfinfo -meta also exposed the XMP marker')
        print('PASS: all three synthetic states and public page text')

if __name__ == '__main__':
    main()
