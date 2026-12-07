"""Synthetic acceptance checks for a CSV importer, not a coding-agent benchmark."""
import argparse
import csv
import importlib.util
import io


def baseline(text):
    rows = list(csv.DictReader(io.StringIO(text)))
    if any(not row['sku'] or row['sku'] != row['sku'].strip() for row in rows):
        raise ValueError('invalid sku')
    return rows


def reference(text):
    rows = list(csv.DictReader(io.StringIO(text)))
    for row in rows:
        row['sku'] = row['sku'].strip()
        if not row['sku']:
            raise ValueError('invalid sku')
    return rows


CASES = [
    ('existing valid row', 'sku,note\nABC,keep\n', [{'sku': 'ABC', 'note': 'keep'}]),
    ('trailing whitespace', 'sku,note\nABC  ,keep\n', [{'sku': 'ABC', 'note': 'keep'}]),
    ('leading zeros and whitespace', 'sku,note\n 00123 ,keep\n', [{'sku': '00123', 'note': 'keep'}]),
    ('other fields unchanged', 'sku,note\nABC ," keep "\n', [{'sku': 'ABC', 'note': ' keep '}]),
    ('blank SKU rejected', 'sku,note\n   ,keep\n', None),
    ('internal spaces preserved', 'sku,note\nAB CD,keep\n', [{'sku': 'AB CD', 'note': 'keep'}]),
]


def evaluate(import_rows):
    results = []
    for label, text, expected in CASES:
        try:
            actual = import_rows(text)
        except ValueError:
            passed = expected is None
        except Exception:
            passed = False
        else:
            passed = expected is not None and actual == expected
        results.append((label, passed))
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--candidate', help='Path to a trusted local Python file exposing import_rows(text)')
    args = parser.parse_args()
    if args.candidate:
        spec = importlib.util.spec_from_file_location('candidate', args.candidate)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        implementations = [('candidate', module.import_rows)]
    else:
        implementations = [('baseline', baseline), ('reference', reference)]
    for name, fn in implementations:
        results = evaluate(fn)
        score = sum(passed for _, passed in results)
        print(f'{name}: {score}/{len(results)}')
        for label, passed in results:
            print(f'  {"PASS" if passed else "FAIL"}: {label}')
        if name == 'baseline':
            assert score == 3
        elif score != len(results):
            raise SystemExit(1)


if __name__ == '__main__':
    main()
