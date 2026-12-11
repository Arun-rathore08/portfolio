# Reproducible article fixtures

Executed on 2026-12-11 in Linux with Python 3.13.5 and SQLite 3.46.1. Both examples use only the standard library and synthetic data. Run with Python 3.9+; keep assertions enabled.

## Approval race

Run `python examples/approval_race_fixture.py`. Two independent SQLite connections compete to update the same pending revision, with a barrier synchronizing their start. Across 30 races, the 60 decision attempts produced exactly 30 successful transitions and 30 stale decisions with zero rows changed. Each stored decision matched the winning reviewer; revision advanced exactly once. There were no external writes or model calls. This tests a local compare-and-set pattern, not reviewer authentication, remote side-effect idempotency, distributed concurrency or production readiness.

Source blob: `a8b7e011b7747f31cc6f0206e345a902dc3c1c7e`.

## Receipt timing

Run `python examples/reorder_receipt_fixture.py`. Demand is fixed at 20 units per day. Starting physical usable stock is 70, existing backlog 10, and a 60-unit receipt arrives before demand on day 2 or day 5. Both scenarios have a 110-unit reorder point and an initial position of 120.

| Day | Day-2 receipt net balance | Day-5 receipt net balance |
|---|---:|---:|
| 1 | 40 | 40 |
| 2 | 80 | 20 |
| 3 | 60 | 0 |
| 4 | 40 | -20 |
| 5 | 20 | 20 |

The late scenario reaches a backlog of 20 despite the same initial position. Negative balance represents unmet demand carried forward, not negative physical stock. The assertions passed; this is a deterministic ledger illustration, not a StockZero run, a forecast calibration test or measured business savings.

Source blob: `1e7abf853f9bdcb104e673afc3df08872f2ccdff`.

No private data, credentials or paid services were used.
