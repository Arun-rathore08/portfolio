"""Synthetic SQLite approval race: no model or external service calls."""
import json
import sqlite3
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier


def decide(path, actor, decision, gate):
    with sqlite3.connect(path, timeout=10) as db:
        gate.wait(timeout=10)
        changed = db.execute(
            "UPDATE requests SET state=?, reviewer=?, revision=revision+1 "
            "WHERE id=1 AND state='pending' AND revision=1",
            (decision, actor),
        ).rowcount
    return changed


def main():
    with TemporaryDirectory() as folder:
        path = Path(folder) / 'approval.db'
        with sqlite3.connect(path) as db:
            db.execute('CREATE TABLE requests(id INTEGER PRIMARY KEY, state TEXT, reviewer TEXT, revision INTEGER)')
        races = 30
        for _ in range(races):
            with sqlite3.connect(path) as db:
                db.execute('DELETE FROM requests')
                db.execute("INSERT INTO requests VALUES (1,'pending',NULL,1)")
            gate = Barrier(2)
            with ThreadPoolExecutor(max_workers=2) as pool:
                a = pool.submit(decide, path, 'reviewer-a', 'approved', gate)
                b = pool.submit(decide, path, 'reviewer-b', 'rejected', gate)
                outcomes = [a.result(), b.result()]
            assert sorted(outcomes) == [0, 1], outcomes
            with sqlite3.connect(path) as db:
                state, reviewer, revision = db.execute('SELECT state, reviewer, revision FROM requests').fetchone()
            assert (state, reviewer) == [('approved', 'reviewer-a'), ('rejected', 'reviewer-b')][outcomes.index(1)]
            assert revision == 2
        print(json.dumps({'python': sys.version.split()[0], 'sqlite': sqlite3.sqlite_version,
                          'races': races, 'decision_attempts': 2*races,
                          'single_winner_races': races, 'rejected_stale_decisions': races,
                          'external_writes': 0}, sort_keys=True))


if __name__ == '__main__':
    main()
