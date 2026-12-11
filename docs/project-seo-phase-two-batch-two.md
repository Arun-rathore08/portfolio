# Project SEO research register — Phase 2 batch 2

Date: 2026-12-11 IST. Scope: public portfolio copy, metadata, topic map and standalone reference checks. Original names, URLs, stacks and development status preserved. Portfolio Analytics Intelligence service_status returned INVALID_ARGUMENT: McpServerError: Session terminated. Actual volume, market-specific demand (India, US, UK, Canada, Australia), trend and organic difficulty remain unknown. No Google Ads planning calls made. Qualitative intent research is not numerical demand evidence.

## HR Data Migration
Route: /projects/hr-data-migration/
Primary: Python SQL Server REST API data migration.
Secondary: recruitment data migration; ATS data migration; SQL Server to REST API migration; persistent ID mapping; resumable data migration; candidate attachment migration; relational data reconciliation; migration retry handling.
Intent: engineering case study, not a general recruitment platform, migration service advertisement or SQL-to-SQL tutorial.
Search-result evidence: https://jobadder.com/resources/data-migration ; https://help.recruitcrm.io/en/articles/8984362-how-recruit-crm-s-data-migration-service-works ; https://help.zoho.com/portal/en/kb/recruit/essentials/data-management/data-migration/articles/data-migration ; https://longlist.io/blog/recruitment-crm-migration . Existing migration services cover mapping and reconciliation; differentiate with the documented Python/REST implementation and dependent-record and attachment recovery design, not a claim of superiority.
Evidence: existing portfolio record. Searches under both accounts for migration returned no repository. No private implementation, client records, transfer totals or throughput independently verified. Standalone reference: first pass 2 records, resumed 3, replay unchanged at 3, both child links correct, 1 pending attachment detected. Simulated destination and in-memory mapping only.
Headings: SQL extraction and API mapping; persistent IDs; validation; synthetic recovery; transformation and retry design; acceptance boundaries.

## Automated Presentations
Route: /projects/automated-presentations/
Primary: Python PowerPoint report automation.
Secondary: automated recruitment reporting; Python PowerPoint generation; template-driven slide generation; candidate tier pagination; structured assessment reports; PowerPoint chart automation; report validation; accessible chart presentation.
Intent: professional reporting implementation, not a generic AI presentation maker or candidate screening page.
Search-result evidence: https://github.com/demi-da/python--pptx-automation ; https://python-pptx.readthedocs.io/en/stable/user/charts.html ; https://github.com/gaussian/python-office-templates/ ; https://przemek-kepka.com/projects/entity-report/ . Template automation and chart generation are established; target the actual recruitment report workflow and tier rules.
Evidence: user-provided recruitment project documentation, November 27 2026. Documents master CSV or stored results, Tier 1 capacity 5, Tier 2 capacity 14, omission of empty second tier, seven analytics charts and selected model-assisted categories. No private template or candidate records published; distinguish model-derived labels from verified data. Searches under both GitHub accounts for powerpoint returned no repository. Standalone fixture: 12 Tier 1 -> 5,5,2; 29 Tier 2 -> 14,14,1; empty Tier 2 -> zero groups. No private generator execution or rendered deck. No time-savings claim.
Headings: structured inputs; tier grouping; slide validation and accessibility; membership and ordering; source-data consistency; acceptance.

## Real-Time LMS
Route: /projects/realtime-lms/
Primary: Django Channels Redis WebSocket chat.
Secondary: real-time LMS chat; Django Channels chat application; Redis channel layer; authenticated WebSocket messaging; WebSocket reconnect recovery; message persistence; cross-worker chat delivery; Django REST Framework chat backend.
Intent: learning-platform messaging implementation case study, not a generic Django tutorial or a measured scalability claim.
Search-result evidence: https://channels.readthedocs.io/en/stable/tutorial/part_2.html ; https://github.com/django/channels_redis/ ; https://channels.readthedocs.io/en/stable/channel_layer_spec.html ; https://djangozen.com/tutorials/django-channels-websockets/ . Official tutorial already explains generic group messaging. Target LMS context, distinction between transport and persistence, authorization and reconnect acceptance. Channel-layer group delivery can drop events at capacity; not a durable history guarantee.
Evidence: existing portfolio project record. Searches under both GitHub accounts for lms returned no matching repository. Private schemas, production authorization, capacity and delivery performance unverified. Standalone fixture merges missed messages with existing view and returns m1,m2,m3 once each; no sockets, Redis or Django. Proposed checks are not claimed implementation results.
Headings: architecture; authenticated rooms and history; capacity; synthetic reconciliation; failure recovery; load testing.

## Reference fixture
https://github.com/Arun-rathore08/portfolio/blob/d840024a6d8458ceeb3fa6f26b3f9e2c1d509852/scripts/project-migration-report-chat-fixture.cjs
Executed the deterministic fixture logic before commit. No external calls or actual product runs. Run with Node.js.

## Implementation
- Content: c253ace901510b986d50d4bd94eb01fe26c433f5
- Topic map: 9aa30ccc423423352d45037c2b5be2e142470f00
- Prior stored inspection: HR migration and automated presentations indexed; real-time LMS not indexed. No fresh URL inspection or indexing submission.
- Follow-up: release verification, numerical keyword evidence and spreadsheet reconciliation.
