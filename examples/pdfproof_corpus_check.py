"""Validate the seven seeded marker channels against PDF Proof; no privacy certification."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys

MARK = 'SYNTHETIC-CHECK-4271'
SOURCES = {'page_text': {'page_text'}, 'info': {'document_info'},
           'xmp': {'xmp_metadata'}, 'annotation': {'annotation_contents'},
           'form_value': {'form_value'},
           # PyMuPDF defaults the attachment description to the filename when omitted.
           'attachment_name': {'attachment_name_tree_key','attachment_filename','attachment_description'},
           'link_uri': {'link_uri'}}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('fixtures', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((args.fixtures/'manifest.json').read_text())
    terms = args.output/'terms.txt'
    terms.write_text(MARK+'\n')
    results = []
    for case in manifest['cases']:
        source = args.fixtures/case['file']
        before = hashlib.sha256(source.read_bytes()).hexdigest()
        dest = args.output/(source.stem+'.json')
        run = subprocess.run([sys.executable,'-m','pdfproof.cli','check',str(source),
                              '--checks','privacy','--terms',str(terms),'--out',str(dest)],
                             capture_output=True, text=True, timeout=120)
        raw = dest.read_text() if dest.exists() else ''
        record = {'file': source.name,'returncode':run.returncode,'seeded':case['seeded']}
        try:
            document = json.loads(raw)['documents'][0]
            hits = {f['source'] for f in document['findings'] if f['rule_id']=='PRIV-TERM-001'}
            expected = set(case['seeded'])
            found = {k for k, aliases in SOURCES.items() if hits & aliases}
            # Form appearance may be visible in native text, depending on parser.
            allowed = expected | ({'page_text'} if 'form_value' in expected else set())
            record.update(found=sorted(found), sources=sorted(hits), coverage=document['coverage']['privacy'],
                          missing=sorted(expected-found), unexpected=sorted(found-allowed),
                          unmatched_sources=sorted(hits-set().union(*SOURCES.values())),
                          unchanged=hashlib.sha256(source.read_bytes()).hexdigest()==before,
                          marker_masked=MARK not in raw+run.stdout+run.stderr,
                          error=document.get('error'))
            record['pass'] = (run.returncode in (0,1,2) and not record['error'] and
                              not record['missing'] and not record['unexpected'] and not record['unmatched_sources']
                              and record['unchanged'] and record['marker_masked'] and
                              ('attachment_name' not in expected or {'attachment_filename','attachment_description'} <= hits))
        except (KeyError, ValueError, IndexError, TypeError) as exc:
            record.update(error=type(exc).__name__,pass_=False)
        results.append(record)
    report={'pdf_proof_revision':'a8dab11878254368d9a83d62bfa63f2ba99cdca3',
            'scope':'Selected seeded known-term channels only; full inspection may be partial.',
            'cases':results,'passed':sum(bool(r.get('pass')) for r in results),'total':len(results)}
    (args.output/'summary.json').write_text(json.dumps(report,indent=2)+'\n')
    terms.unlink()
    print(json.dumps(report,indent=2))
    if report['passed'] != report['total']:
        sys.exit(1)


if __name__=='__main__':
    main()
