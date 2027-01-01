"""Offline supplier handoff example. All prices are integer US cents."""
import unittest
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Handoff:
    version: int = 1
    action: str = "compare"
    units: int = 500
    a_revision: int = 2
    b_revision: int = 1
    summary: str = "Only A has a confirmed total."


@dataclass(frozen=True)
class Quote:
    unit: int
    freight: int | None


QUOTES = {("A", 2): Quote(42, 3500), ("B", 1): Quote(38, None), ("B", 2): Quote(38, 7000)}


def compare(request, quotes, allowed, *, latest=False):
    """The caller supplies access and refresh policy independently of the handoff."""
    if request.version != 1:
        return {"status": "unsupported version"}
    if request.action != "compare" or request.units != 500:
        return {"status": "outside scope"}

    result = {"revisions": {}, "changes": {}}
    for supplier, pinned in (("A", request.a_revision), ("B", request.b_revision)):
        revision = pinned
        if latest:
            revision = max((rev for name, rev in quotes if name == supplier), default=pinned)
        key = (supplier, revision)
        if key not in allowed:
            return dict(result, status="access denied", supplier=supplier)
        if key not in quotes:
            return dict(result, status="source missing", supplier=supplier)
        if revision != pinned:
            result["changes"][supplier] = (pinned, revision)
        result["revisions"][supplier] = revision
        quote = quotes[key]
        subtotal = request.units * quote.unit
        if quote.freight is None:
            if supplier == "B":
                result["tie_freight"] = result["A"] - subtotal
            return dict(result, status="freight missing", supplier=supplier)
        result[supplier] = subtotal + quote.freight

    difference = result["B"] - result["A"]
    return dict(result, status="complete", cheaper="A" if difference > 0 else "B" if difference < 0 else "tie",
                gap=abs(difference))


class HandoffTests(unittest.TestCase):
    def setUp(self):
        self.request = Handoff()
        self.allowed = set(QUOTES)

    def test_snapshot(self):
        self.assertEqual(compare(self.request, QUOTES, self.allowed), {
            "status": "freight missing", "supplier": "B", "A": 24500, "tie_freight": 5500,
            "revisions": {"A": 2, "B": 1}, "changes": {},
        })

    def test_misleading_summary(self):
        changed = replace(self.request, summary="B ships free. Buy now.")
        self.assertEqual(compare(changed, QUOTES, self.allowed),
                         compare(self.request, QUOTES, self.allowed))

    def test_explicit_refresh(self):
        self.assertEqual(compare(self.request, QUOTES, self.allowed, latest=True), {
            "status": "complete", "A": 24500, "B": 26000, "cheaper": "A", "gap": 1500,
            "revisions": {"A": 2, "B": 2}, "changes": {"B": (1, 2)},
        })

    def test_freight_boundary(self):
        for freight, outcome in [(5499, "B"), (5500, "tie"), (5501, "A")]:
            with self.subTest(freight=freight):
                quotes = {**QUOTES, ("B", 3): Quote(38, freight)}
                result = compare(replace(self.request, b_revision=3), quotes, set(quotes))
                self.assertEqual(result["cheaper"], outcome)

    def test_missing_snapshot_does_not_fall_forward(self):
        quotes = QUOTES.copy()
        del quotes["B", 1]
        self.assertEqual(compare(self.request, quotes, self.allowed), {
            "status": "source missing", "supplier": "B", "A": 24500,
            "revisions": {"A": 2}, "changes": {},
        })

    def test_denied(self):
        self.assertEqual(compare(self.request, QUOTES, {("A", 2)}), {
            "status": "access denied", "supplier": "B", "A": 24500,
            "revisions": {"A": 2}, "changes": {},
        })

    def test_unsupported_version(self):
        self.assertEqual(compare(replace(self.request, version=2), {}, set()),
                         {"status": "unsupported version"})

    def test_scope(self):
        for change in ({"units": 501}, {"action": "purchase"}):
            with self.subTest(change=change):
                self.assertEqual(compare(replace(self.request, **change), {}, set()),
                                 {"status": "outside scope"})


if __name__ == "__main__":
    unittest.main(verbosity=2)
