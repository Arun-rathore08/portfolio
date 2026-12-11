# Phase 4: cross-site search intent and internal link audit

Reviewed December 11, 2026. Baseline commit dd6b040923de0903062b0e08e64cc116069643e8. Live sitemap HTTP 200, 82 entries, no duplicate locations. All 36 project pages and 26 articles present; five services, archives and core pages. Final project release and browser tests passed. Earlier Firefox browser failure was in browser installation, not a page assertion.

## Findings and implementation

- Reviewed all 36 project targets, 26 article titles and section-level links, five service associations, 13 topic clusters, category and research hub templates. The URL map covered only eight articles; added remaining eighteen. No exact duplicate normalized primary targets in the reviewed project/article sets.
- Existing per-post project lists override many newer topic-map entries. The curated map now takes precedence when present, preserving per-post and technical-term fallback for future unmapped posts. Curated project and article recommendations use explicit order, with no unrelated fallback when a map exists. HeatOps has no forced project recommendation; its FastAPI article relationship and homepage link are more relevant than old frontend clones. All 36 project and 26 article maps are explicit. Existing headings, content and URLs preserved except two contextual article links. No client websites or private repository links added.
- Updated lead-generation cluster and related reading, MCP security and retrieval associations, removed weak project recommendations, refreshed four service reading lists. Build checks now verify the intended rendered recommendation blocks and report detail-page contextual inbound counts. Archive/navigation links still provide discovery. No new index policy, canonical, redirect or layout changes.
- Source-map counts: {"projects":36,"articles":26,"services":5,"projectMaps":[35,36],"projectEdges":[67,68],"articleProjectMaps":[23,26],"articleProjectEdges":[35,47],"articleRelatedMaps":[25,26],"articleEdges":[84,73]}. Counts are directed configured relationships, not live crawl counts. Final build and production verification required.

## Search Console evidence

December 8–11, 2026, new domain, dataState all: 21 visible query rows, 36 impressions, 0 clicks (sum of visible rows, not all property impressions). Combined query/page dimension rejected by connector schema. Used eight exact page filters as a workaround; redaction article 12 impressions across nine visible queries; metadata article 4 across two; real-time voice guide 5 across three; agent-testing guide 2 across one; PDF Proof, lead-generation article, voice-agent project and LLM regression guide returned no visible rows. No shared query in these sampled results. Small, early dataset and omitted queries mean this does not rule out cannibalization. No numerical market demand or ranking improvement claimed.

## Query ownership

| Cluster | Distinct owners |
| --- | --- |
| PDF | PDF Proof: inspection implementation; redaction: permanent removal verification; metadata: metadata inspection; reading order: tagged and extracted order |
| Agents/MCP | MCP introduction: protocol basics; MCP vs A2A: delegation comparison; security: production checklist; Unified: shared context; Playwright: browser integration; keyword MCP: SEO provider integration; agent testing: general workflow evaluation; approval testing: human gate; LLM regression: versioned model cases; QA project: concept |
| RAG | evaluation: diagnosis; hybrid search: ranking fusion; pgvector: filtered ANN; CV ranking: recruitment case study; service: commercial engagement |
| Voice/CRM | real-time guide: architecture; receptionist: call-to-booking flow; lead-generation: inbound qualification; voice case study: implementation; Cohabi: HMO sales; CRM automation: routing; service: commercial engagement |
| Data | SuperGPT: conversational analytics implementation; natural-language SQL: query validation; pandas/Polars: library selection; cleaning: CSV workflow; StockZero: replenishment implementation; forecasting: censored demand; reorder: calculation |
| Learning/frontend | internship: exercise collection; Weather Site: API integration; JavaScript To-Do: DOM state; Django To-Do: persisted user tasks; task assignment: relational model/export; old portfolio: historic HTML learning artifact; current home/about: professional identity |

## Content gaps for editorial planning (not new published content)

Prioritize source-supported articles: local PDF OCR and verification (already planned; avoid competing with redaction); WebSocket reconnection and durable history for LMS; idempotent CRM handoff and event reconciliation (extend the lead-generation article first rather than duplicate it); product-level image splitting and attribute evaluation; inventory supplier-pack/MOQ validation (distinct from reorder point); MCP context revision and revocation (distinct from introductory/security guides). Do not invent keyword volumes or performance benchmarks. Reuse existing articles where intent matches.

## Outstanding

Fresh full-site production checks, browser/accessibility regression, actual search-performance monitoring, and SEO tracker numerical evidence reconciliation. The live sitemap baseline is not a full crawl. Existing country-wise project evidence remains in the batch registers. No direct indexing requests made.
