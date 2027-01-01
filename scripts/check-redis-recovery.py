"""Run with Python 3.10+ and Redis 7 server/CLI on PATH. No external Redis required."""
import json
import os
import secrets
import socket
import sqlite3
import subprocess
import tempfile
import time


def check(port, password):
    def cli(*args):
        reply = subprocess.check_output(
            ["redis-cli", "-h", "127.0.0.1", "-p", port, "-2", "--json", *args],
            timeout=3, text=True, env={**os.environ, "REDISCLI_AUTH": password})
        return json.loads(reply)

    stream = "demo:reports:20261225"
    group = "workers"
    event = ["event_id", "evt-101", "tenant", "tenant-a"]
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE reports(tenant TEXT, event TEXT, PRIMARY KEY(tenant,event))")

    def write(entry):
        fields = dict(zip(entry[1][::2], entry[1][1::2]))
        with db:
            return db.execute(
                "INSERT INTO reports VALUES (?,?) ON CONFLICT(tenant,event) DO NOTHING",
                (fields["tenant"], fields["event_id"])).rowcount

    def receive():
        return cli("XREADGROUP", "GROUP", group, "worker-a", "COUNT", "1",
                   "STREAMS", stream, ">")[0][1][0]

    assert cli("XGROUP", "CREATE", stream, group, "0", "MKSTREAM") == "OK"
    assert cli("XADD", stream, "1-0", *event) == "1-0"
    first = receive()
    assert first == ["1-0", event]
    writes = [write(first)]
    # Simulate a missed acknowledgment, keeping the same database connection.
    pending = cli("XPENDING", stream, group, "-", "+", "1")[0]
    assert pending[1] == "worker-a" and pending[3] == 1
    time.sleep(5.1)
    claim = cli("XAUTOCLAIM", stream, group, "worker-b", "5000", "0-0", "COUNT", "10")
    assert claim == ["0-0", [first], []]
    pending = cli("XPENDING", stream, group, "-", "+", "1")[0]
    assert pending[1] == "worker-b" and pending[3] == 2
    writes.append(write(claim[1][0]))
    acks = [cli("XACK", stream, group, "1-0") for _ in range(2)]
    assert acks == [1, 0]
    assert cli("XPENDING", stream, group)[0] == 0
    assert cli("XRANGE", stream, "-", "+") == [first]
    print("worker-a -> worker-b, deliveries 1 -> 2, XACK", acks, "pending 0, retained 1")

    assert cli("XADD", stream, "2-0", *event) == "2-0"
    retry = receive()
    assert retry == ["2-0", event]
    writes.append(write(retry))
    assert cli("XACK", stream, group, "2-0") == 1
    assert writes == [1, 0, 0]
    assert db.execute("SELECT * FROM reports").fetchall() == [("tenant-a", "evt-101")]
    db.close()
    print("IDs 1-0, 1-0, 2-0. SQLite inserts", writes, "final rows 1")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable assertions.")
    with tempfile.TemporaryDirectory() as tmp:
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 0))
            port = str(probe.getsockname()[1])
        password = secrets.token_hex(24)
        server = subprocess.Popen(
            ["redis-server", "--port", port, "--bind", "127.0.0.1",
             "--requirepass", password, "--dir", tmp, "--save", "", "--appendonly", "no"],
            stdout=subprocess.DEVNULL)
        try:
            for _ in range(100):
                if server.poll() is not None:
                    raise RuntimeError("Redis failed to start")
                try:
                    with socket.create_connection(("127.0.0.1", int(port)), timeout=0.1):
                        break
                except OSError:
                    time.sleep(0.05)
            else:
                raise TimeoutError("Redis did not become ready")
            check(port, password)
        finally:
            server.terminate()
            server.wait(timeout=5)
