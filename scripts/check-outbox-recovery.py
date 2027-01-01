"""Run with Python 3.10+ and assertions enabled. All stores are temporary."""
import multiprocessing as mp
import os
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

CRASH = 71


def checkpoint(target, name):
    if target == name:
        os._exit(CRASH)  # Skip cleanup to force recovery from disk.


def worker(root, target):
    with closing(sqlite3.connect(root / "orders")) as orders, \
         closing(sqlite3.connect(root / "broker")) as broker, \
         closing(sqlite3.connect(root / "warehouse")) as warehouse:
        if target:
            with orders:
                orders.execute("UPDATE orders SET confirmed=1 WHERE id=42")
                orders.execute("INSERT INTO outbox VALUES ('confirm-42', 42, 0)")
                checkpoint(target, "before-order-commit")
            checkpoint(target, "after-order-commit")

        for event, order in orders.execute("SELECT event, oid FROM outbox WHERE sent=0").fetchall():
            with broker:
                broker.execute("INSERT INTO messages VALUES (?, ?, 0)", (event, order))
            checkpoint(target, "after-acceptance")
            with orders:
                orders.execute("UPDATE outbox SET sent=1 WHERE event=?", (event,))

        pending = broker.execute("SELECT rowid, event, oid FROM messages WHERE ack=0").fetchall()
        for message, event, order in pending:
            with warehouse:
                marker = warehouse.execute("INSERT INTO seen VALUES (?) ON CONFLICT(event) DO NOTHING", (event,))
                if marker.rowcount:
                    warehouse.execute("INSERT INTO picks VALUES (?)", (order,))
                checkpoint(target, "before-pick-commit")
            checkpoint(target, "after-pick-commit")
            with broker:
                broker.execute("UPDATE messages SET ack=1 WHERE rowid=?", (message,))


def snapshot(root):
    with closing(sqlite3.connect(root / "orders")) as orders, \
         closing(sqlite3.connect(root / "broker")) as broker, \
         closing(sqlite3.connect(root / "warehouse")) as warehouse:
        confirmed = orders.execute("SELECT confirmed FROM orders WHERE id=42").fetchone()[0]
        events = orders.execute("SELECT event, oid, sent FROM outbox").fetchall()
        messages = broker.execute("SELECT event, oid, ack FROM messages").fetchall()
        seen = warehouse.execute("SELECT event FROM seen").fetchall()
        picks = warehouse.execute("SELECT oid FROM picks").fetchall()
        return confirmed, events, messages, seen, picks


def check(root, target, expected, recovered):
    schemas = {
        "orders": """CREATE TABLE orders(id INTEGER PRIMARY KEY, confirmed INTEGER);
                     INSERT INTO orders VALUES (42, 0);
                     CREATE TABLE outbox(event TEXT PRIMARY KEY, oid INTEGER, sent INTEGER);""",
        "broker": "CREATE TABLE messages(event TEXT, oid INTEGER, ack INTEGER);",
        "warehouse": "CREATE TABLE seen(event TEXT PRIMARY KEY); CREATE TABLE picks(oid INTEGER);",
    }
    for name, schema in schemas.items():
        with closing(sqlite3.connect(root / name)) as db:
            db.executescript(schema)

    for stop, code, state in [(target, CRASH, expected), (None, 0, recovered)]:
        child = mp.get_context("spawn").Process(target=worker, args=(root, stop))
        child.start()
        child.join()
        assert child.exitcode == code, (target, child.exitcode)
        actual = snapshot(root)
        assert actual == state, (target, actual, state)
    print(target, "accepted:", len(actual[2]), "picks:", len(actual[4]))


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Enable assertions to run the recovery checks.")
    print("SQLite", sqlite3.sqlite_version)
    empty = (0, [], [], [], [])
    pending = [("confirm-42", 42, 0)]
    done = [("confirm-42", 42, 1)]
    seen = [("confirm-42",)]
    picks = [(42,)]
    complete = (1, done, done, seen, picks)
    cases = [
        ("before-order-commit", empty, empty),
        ("after-order-commit", (1, pending, [], [], []), complete),
        ("after-acceptance", (1, pending, pending, [], []), (1, done, done * 2, seen, picks)),
        ("before-pick-commit", (1, done, pending, [], []), complete),
        ("after-pick-commit", (1, done, pending, seen, picks), complete),
    ]
    for case in cases:
        with TemporaryDirectory() as directory:
            check(Path(directory), *case)
