# Technical evidence follow-up, 2026-12-11

## DataFrame comparison

[First CI run](https://github.com/Arun-rathore08/portfolio/actions/runs/48698902485): Python 3.13.18, Linux x86-64. Identical 100,000-row CSV, 960,892 bytes, 97 groups and 959,968 included units. All six output comparisons passed.

| Engine | Trial 1 (ms) | Trial 2 (ms) | Trial 3 (ms) | Median (ms) | Maximum peak RSS (KiB) |
|---|---:|---:|---:|---:|---:|
| pandas 2.2.3 | 24.670 | 25.256 | 25.371 | 25.256 | 85920 |
| Polars 1.35.2 | 13.123 | 13.379 | 13.072 | 13.123 | 91324 |

Imports excluded from elapsed time but included in process RSS. Filesystem cache uncontrolled, thread caps requested, no Parquet or universal speedup claim.

## PDF Proof

[Corrected CI run](https://github.com/Arun-rathore08/portfolio/actions/runs/48699079060): pinned PDF Proof a8dab11878254368d9a83d62bfa63f2ba99cdca3. All nine corpus cases passed, all seeded channel types were found, clean control had no supplied-term hits. All nine inputs unchanged and marker masked in JSON and captured output. First run was 7/9 because the checker had not included the attachment description, which PyMuPDF defaults to the filename. The corrected checker explicitly requires both filename and description for attachment fixtures. Every full inspection remains partial. No privacy certification or unsupported-channel detection claim.

## Voice

Local Python 3.13.5, 30 normal and 30 interrupted simulated turns. 30/30 interrupted turns suppressed late playback. Median simulated playback 35.456 ms, p95 35.854 ms, configured delays 10/15/10 ms. CI independently passed. No speech, audio, real network or CRM calls. Not a production latency benchmark.

## Downloads

The workbook is byte-identical to the previously validated Excel file. The gzip TAR contains every entry of the original corpus ZIP byte-for-byte, including the generator and manifest. All assets are synthetic. The build and live verifier check file sizes and SHA-256 digests. Download responses request attachment handling and noindex.
