# PDF inspection and DataFrame evidence (2026-12-11)

## PDF corpus

Run `python examples/pdf_inspection_corpus.py --out pdf-inspection-fixtures` with PyMuPDF 1.26.7. It creates nine synthetic PDFs: clean, seven single-seed channels and combined. It validates seven expected channel-presence flags per file, 63 in total, plus public-text preservation. All passed locally. The reference extractor also included the form widget appearance in page text, so the form fixture expects both flags. This is a reference-parser check, not a PDF Proof execution or a privacy/accessibility certification. OCR, embedded-file content, older revisions and malformed PDFs are not covered. No sensitive real data is included.

Verified source blob: c508cf937490ade7ae19f9b9b53c9883e6064bb5.

## CSV workload

Run `python examples/dataframe_benchmark.py --rows 100000 --trials 3` on Linux. Install pandas and Polars to enable both branches. The generated CSV was 960,892 bytes, with 97 groups and 959,968 total included units. Each subprocess must match the independent expected group totals.

| Trial | pandas 2.2.3 elapsed seconds | Peak process RSS (KiB) |
|---|---:|---:|
| 1 | 0.025000518 | 107660 |
| 2 | 0.019883669 | 107660 |
| 3 | 0.018443205 | 107656 |

Python 3.13.5, Linux 6.18.64 x86-64, glibc 2.41. All three pandas runs matched expected output. Median read/filter/group time was 0.019884 seconds. Imports excluded from time but included in peak process RSS; filesystem cache was not controlled and single-thread environment caps were requested. Polars unavailable and installation failed, so its branch remains unexecuted. No comparative speedup, Parquet result or production benchmark is claimed.

Verified source blob: 9a28d03ba89a5fc697e728133483d41a9aac0be5.
