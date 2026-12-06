# n8n Error Handling: Prevent Duplicate Webhook and CRM Records

Editorial draft for the next publishing slot; not an indexable article yet.

Primary keyword: n8n error handling. Secondary intent: n8n prevent duplicate webhook events, CRM webhook deduplication. The official n8n idempotency guide and community discussion support the intent, not exact monthly searches or keyword difficulty. Do not invent a volume. Preserve the existing workflow automation service URL.

## Why a retry can create another lead

Imagine a webhook sends a fictional lead to a CRM. The CRM saves the lead, but its response never reaches the workflow. A retry of the same create request may save a second record. The workflow should distinguish an unsuccessful write from an unknown result.

## Decide which errors are safe to retry

Use node retry options for transient errors when the operation is safe to repeat. Treat invalid input, authorization failures and conflicting payloads as review or correction cases rather than endlessly retrying. Respect documented rate-limit guidance and bound retry attempts. Configure an error workflow with an Error Trigger to record a sanitized failure summary, not customer details or credentials. A failure notification is not proof that all previous steps rolled back.

## Use a stable event identifier

A webhook may be delivered more than once. Scope its trusted identifier to the producer, tenant and intended action. Reusing an execution ID generated on every attempt does not deduplicate a logical business event. Reject reuse of the same key with different validated payloads. Preserve the event and outcome long enough for the sender's retry window. Database uniqueness constraints and atomic claims matter when deliveries overlap.

## Test the transaction boundary

The local Python and SQLite example in [workflow_replay.py](https://github.com/Arun-rathore08/portfolio/blob/ae199eb058576a8ba264373cbeccd2e6bf723eb2/examples/workflow_replay.py) passed five tests on synthetic records.

| Scenario | Observed lead count |
|---|---:|
| Repeated event | 1 |
| Simulated lost acknowledgement and replay | 1 |
| Failure before commit | 0 |
| Retry after rollback | 1 |
| Same ID with changed payload | 1, conflicting payload rejected |
| Two distinct event IDs | 2 |

The test uses one in-memory SQLite connection. It does not exercise concurrent webhook workers, an actual n8n installation or an external CRM. A local transaction cannot roll back a separate remote system.

## Design the real n8n workflow

Validate the authenticated producer and incoming payload. Assign or derive the business key, atomically claim the event in durable storage, and process the intended action. If the remote API supports an idempotency key, send the same key on retries. If it does not, use supported unique identifiers, upserts or reliable outcome reconciliation. Route uncertain outcomes for review instead of blindly retrying. Store only necessary identifiers and state. Define explicit ownership for failed and stuck events.

## Verify before deployment

In a sandbox, replay the same webhook concurrently, simulate a remote success followed by a timeout, test an invalid payload and an authorization denial, and verify the destination record count. Use separate tests for routing, CRM writes and recovery. Test the intended n8n version and CRM API contract. Do not call a real customer or create a live lead for this exercise.

## References

- https://blog.n8n.io/idempotency-api/
- https://github.com/n8n-io/skills/blob/main/skills/n8n-error-handling-official/references/API_WORKFLOWS.md
- https://github.com/n8n-io/skills/blob/main/skills/n8n-error-handling-official/references/ERROR_WORKFLOWS.md
- https://docs.python.org/3/library/sqlite3.html

Before publication: validate current search intent, check the exact article slug and metadata against the daily blog plan, add links to the AI workflow automation service and AI agent testing article, and follow the normal site verification workflow. Do not publish a third article on December 6 merely to fill a keyword gap.
