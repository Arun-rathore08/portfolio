# Searchable PDF article review — 2026-12-12

## Publication and search evidence
Original publication commit 820852adc3017669b3f332571e85fac4d0caa839. Live release verification 48985807642 confirmed HTTP 200, compressed response, 84 indexable routes and successful static checks. No new article indexing or rankings inferred.

MCP service_status and keyword_provider_status succeeded. GSC topic "searchable PDF", both old and new properties, finalized 2026-11-12 through 2026-12-08, returned no visible matching rows. Prepublication window. Google Ads disabled; no Ads calls. Trends unavailable. Bing weekly data fetched 2026-12-12 between 14:33:32 and 14:34:07 UTC.

| Keyword | Market | Returned weeks | Bing impressions sum |
|---|---|---:|---:|
| make scanned PDF searchable | IN / en-IN | 0 returned | Not available |
| make scanned PDF searchable | US / en-US | 0 returned | Not available |
| searchable PDF | IN / en-IN | 22 | 54 |
| searchable PDF | US / en-US | 24 | 189 |
| OCR PDF | IN / en-IN | 24 | 274 |
| OCR PDF | US / en-US | 24 | 2394 |

Returned dated rows span 2026-06-20 to 2026-12-05. Missing weeks are not assumed zero. Bing impressions are neither Google search volume nor portfolio impressions. Primary task intent stays "make a scanned PDF searchable without uploading"; secondary terms "OCR PDF", "searchable PDF", local OCR, mixed PDF pages, verify searchable text. Distinguish tool-intent broader terms from the article's tutorial intent. No title/URL/date change or claim PDF Proof converts PDFs. Add the two OCR articles to the existing document-engineering cluster and add a contextual link to the morning OCR-engine comparison.

## Independent reproduction
Local Python with PyMuPDF 1.26.7, Tesseract 5.5.0, Poppler 25.06.0; synthetic two-page fixture, no personal documents or network. Run python examples/scanned_pdf_searchability.py. Observed:
- original page 1: Dispatch summary; page 2: empty;
- output page 1: Dispatch summary; page 2: Delivery reference DEL-7024;
- output pages: 2; all assertions passed.
Fixture source commit 9d82753fa2d9ade64c032962b8223291dbe51df5.
This is an independent saved-file verification using direct Tesseract PDF output and PyMuPDF page assembly, not an OCRmyPDF rerun. OCRmyPDF is not installed in this local environment; optional --engine ocrmypdf path is provided but unexecuted. Original article's reported OCRmyPDF 16.7.0 trial is distinguished from the independently verified result. No universal recognition accuracy, page visual fidelity, accessibility or privacy certification claimed. Current OCRmyPDF documentation confirms skip/redo/force modes, version 17 mode syntax, legacy flags and sidecar limitations. Do not claim numerical readability score without a measurement.
