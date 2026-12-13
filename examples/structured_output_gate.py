"""Synthetic output-boundary check; no LLM requests or external writes.
Run with Python and jsonschema (tested with 4.26.0).
"""
import json
from jsonschema import Draft202012Validator

SCHEMA = {
    "type": "object",
    "properties": {
        "category": {"enum": ["invoice", "refund", "needs_review"]},
        "message_id": {"type": "string", "minLength": 1},
        "excerpt": {"type": "string", "minLength": 1},
    },
    "required": ["category", "message_id", "excerpt"],
    "additionalProperties": False,
}
VALIDATOR = Draft202012Validator(SCHEMA)
# The intent and permission are independent, trusted fixture inputs, not model fields.
SOURCE = {"message_id": "ticket-1", "text": "I want a copy of my invoice, not a refund.", "verified_intent": "invoice"}
GOOD = {"category": "invoice", "message_id": "ticket-1", "excerpt": "copy of my invoice"}


def gate(status, raw, permitted, writes):
    if status != "completed":
        return status, False
    try:
        proposed = json.loads(raw)
    except (TypeError, ValueError):
        return "invalid_json", False
    if not VALIDATOR.is_valid(proposed):
        return "invalid_schema", False
    if proposed["message_id"] != SOURCE["message_id"] or proposed["excerpt"] not in SOURCE["text"]:
        return "unsupported_evidence", True
    if proposed["category"] != SOURCE["verified_intent"]:
        return "intent_review", True
    if not permitted:
        return "permission_denied", True
    writes.append(proposed["category"])
    return "accepted", True


def main():
    cases = [
        ("correct", "completed", json.dumps(GOOD), True, "accepted", True),
        ("wrong intent", "completed", json.dumps({**GOOD, "category": "refund", "excerpt": "not a refund"}), True, "intent_review", True),
        ("wrong source", "completed", json.dumps({**GOOD, "message_id": "ticket-2"}), True, "unsupported_evidence", True),
        ("invented quote", "completed", json.dumps({**GOOD, "excerpt": "send my receipt"}), True, "unsupported_evidence", True),
        ("permission denied", "completed", json.dumps(GOOD), False, "permission_denied", True),
        ("bad schema", "completed", json.dumps({**GOOD, "category": "unknown"}), True, "invalid_schema", False),
        ("invalid JSON", "completed", "{", True, "invalid_json", False),
        ("refusal", "refusal", json.dumps(GOOD), True, "refusal", False),
        ("incomplete", "incomplete", json.dumps(GOOD), True, "incomplete", False),
    ]
    writes, results = [], []
    for label, status, raw, permitted, expected, schema_pass in cases:
        before = len(writes)
        decision, valid = gate(status, raw, permitted, writes)
        assert (decision, valid) == (expected, schema_pass), label
        assert len(writes) - before == int(expected == "accepted"), label
        results.append({"case": label, "schema_pass": valid, "decision": decision})
    assert writes == ["invoice"]
    print(json.dumps({"cases": results, "passed": len(results), "simulated_writes": len(writes)}, indent=2))


if __name__ == "__main__":
    main()
