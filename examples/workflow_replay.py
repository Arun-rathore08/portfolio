"""Local SQLite demonstration, not an n8n or remote CRM integration test."""
import sqlite3
import unittest


def process(db, event_id, payload, fail_before_commit=False):
    with db:
        prior = db.execute('SELECT payload FROM events WHERE id=?', (event_id,)).fetchone()
        if prior:
            if prior[0] != payload:
                raise ValueError('same event ID, different payload')
            return 'duplicate'
        db.execute('INSERT INTO events VALUES (?,?)', (event_id, payload))
        db.execute('INSERT INTO leads VALUES (?,?)', (event_id, payload))
        if fail_before_commit:
            raise RuntimeError('synthetic transaction failure')
    return 'created'


class ReplayTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.addCleanup(self.db.close)
        self.db.executescript('CREATE TABLE events(id TEXT PRIMARY KEY,payload TEXT NOT NULL); CREATE TABLE leads(id TEXT PRIMARY KEY,payload TEXT NOT NULL);')

    def count(self):
        return self.db.execute('SELECT count(*) FROM leads').fetchone()[0]

    def test_duplicate(self):
        self.assertEqual(process(self.db, 'e1', 'lead A'), 'created')
        self.assertEqual(process(self.db, 'e1', 'lead A'), 'duplicate')
        self.assertEqual(self.count(), 1)

    def test_lost_ack(self):
        process(self.db, 'e1', 'lead A')  # pretend the successful acknowledgement was lost
        self.assertEqual(process(self.db, 'e1', 'lead A'), 'duplicate')
        self.assertEqual(self.count(), 1)

    def test_rollback_then_retry(self):
        with self.assertRaises(RuntimeError):
            process(self.db, 'e1', 'lead A', True)
        self.assertEqual(self.count(), 0)
        self.assertEqual(self.db.execute('SELECT count(*) FROM events').fetchone()[0], 0)
        self.assertEqual(process(self.db, 'e1', 'lead A'), 'created')
        self.assertEqual(self.count(), 1)

    def test_conflicting_payload(self):
        process(self.db, 'e1', 'lead A')
        with self.assertRaises(ValueError):
            process(self.db, 'e1', 'lead B')
        self.assertEqual(self.count(), 1)
        self.assertEqual(self.db.execute('SELECT payload FROM leads').fetchone()[0], 'lead A')

    def test_distinct_events(self):
        process(self.db, 'e1', 'lead A')
        process(self.db, 'e2', 'lead A')
        self.assertEqual(self.count(), 2)


if __name__ == '__main__':
    unittest.main(verbosity=2)
