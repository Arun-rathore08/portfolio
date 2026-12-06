# Indexing and performance review — 2026-12-01

## Verified release versus historical search-engine observations

Live release 5a043505c55350fa496e4cb9b96c3494c1b52f9c passed 49 sitemap URL checks, all canonical, metadata, robots, response headers, assets and IndexNow checks. Contact readiness 200, true. This proves technical crawl eligibility, not inclusion in a search index.

Reporting workbook snapshots:
- Google URL Inspection sync 02:39 UTC (08:09 IST): 30 inspected, 14 submitted and indexed, 9 unknown, 7 discovered currently not indexed. The 14 indexed results reported matching declared and Google canonical URLs. Inspection results refer to earlier content; inspect again after the latest release has been crawled.
- 19 current sitemap URLs have no inspection observation in that snapshot. Do not classify them as not indexed.
- Google sitemap last downloaded Nov 30 14:34 UTC: 30 submitted URLs, no warnings or errors; Bing sitemap last crawled Nov 29 09:32 UTC: 25 URLs, Success. These are older processed sitemap counts, not current indexed URL counts. Current sitemap contains 49.
- Search Queries and Search Pages: header-only export at 03:09 UTC. No actual impression/click/position claims or CTR conclusions.

## Priority inspection queue

Reinspect commercially important services and core evidence pages first, after confirming the exact live release. Use current URL Inspection results to replace these historical categories, not repeated indexing requests.

| Priority | URL path | Latest available observation |
| --- | --- | --- |
| 1 | /services/rag-application-development/ | Discovered, not indexed |
| 1 | /services/python-backend-development/ | Discovered, not indexed |
| 1 | /projects/ai-cv-ranking/ | Unknown to Google |
| 1 | /projects/voice-ai-agents/ | Unknown to Google |
| 1 | /projects/crm-automation/ | Unknown to Google |
| 1 | /projects/supergpt/ | Discovered, not indexed |
| 1 | /projects/pdf-proof/ | Discovered, not indexed |
| 1 | /projects/unified-ai-system/ | Unknown to Google |
| 1 | /projects/stockzero/ | Not inspected in snapshot |
| 1 | /blog/run-local-llm-without-gpu/ | Not inspected in snapshot |
| 2 | /blog/ai-agents-vs-agentic-ai/ | Discovered, not indexed |
| 2 | /blog/how-to-redact-a-pdf-permanently/ | Discovered, not indexed |
| 2 | /blog/category/ai-agents-mcp/ | Unknown to Google |
| 2 | /projects/heatops/ | Discovered, not indexed |
| 2 | /projects/hr-data-migration/ | Unknown to Google |
| 2 | /projects/automated-presentations/ | Unknown to Google |
| 2 | /projects/realtime-lms/ | Unknown to Google |
| 2 | /projects/shuledirect/ | Unknown to Google |
| 2 | /projects/agent-workflow-qa/ | Not inspected in snapshot |
| 2 | /projects/deep-finance-research/ | Not inspected in snapshot |
| 2 | /projects/polygon-quote-research/ | Not inspected in snapshot |
| 3 | /projects/virtual-signature/ | Not inspected in snapshot |
| 3 | /projects/contact-form-api/ | Not inspected in snapshot |
| 3 | /projects/hand-gesture-control/ | Not inspected in snapshot |
| 3 | /projects/django-openai-chatbot/ | Not inspected in snapshot |
| 3 | /projects/user-task-assignment/ | Not inspected in snapshot |
| 3 | /projects/netflix-homepage-clone/ | Not inspected in snapshot |
| 3 | /projects/frontend-car-team-pages/ | Not inspected in snapshot |
| 3 | /projects/javascript-todo/ | Not inspected in snapshot |
| 3 | /projects/python-internship-exercises/ | Not inspected in snapshot |
| 3 | /projects/weather-site/ | Not inspected in snapshot |
| 3 | /projects/python-quiz-android/ | Not inspected in snapshot |
| 3 | /projects/django-todo/ | Not inspected in snapshot |
| 3 | /projects/fast-food-web/ | Not inspected in snapshot |
| 3 | /projects/early-personal-website/ | Not inspected in snapshot |

Review current sitemap processing in Google Search Console and Bing Webmaster Tools using the existing sitemap URL; do not submit duplicates or use Google's Indexing API for ordinary portfolio URLs. Request indexing selectively for genuinely updated high-priority pages after live eligibility checks; wait for fresh inspection observations and evaluate source relevance, internal links and unique value if a page remains excluded. Existing sitemap and IndexNow delivery already verified; no changes solely to force crawler activity. Do not remove early projects solely based on word count or incomplete indexing data. Search Console/Bing admin access is not provided through the current connectors.

## Performance

Historical PageSpeed sample: Dec 1 03:13–03:14 UTC, four URLs in both mobile/desktop. 99–100 performance, 100 accessibility and SEO, LCP 217–766 ms, CLS 0–0.023, TBT 0 ms. No URL-level field INP. Earlier than the current deployment; not a current field CWV assessment.

Run the new Live performance baseline workflow for the exact deployed commit. It collects twelve fresh Lighthouse lab runs (six routes × two devices), records LCP, CLS, TBT, FCP, scores and review flags, saves full JSON artifacts, verifies the release before and after, and uses no paid API, real enquiries or analytics consent. The default navigation is a new visitor without consent; real-user metrics and consented third-party performance require separate assessment. Scores vary by test conditions; repeat comparable runs before changing code. Do not claim PSI or CrUX results from this Lighthouse workflow. Use the existing private PageSpeed reporting integration for a separate current PSI/field-data refresh. Review flags are not a ranking guarantee.

## Sources

https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
https://developers.google.com/search/docs/essentials/technical
https://developers.google.com/speed/docs/insights/v5/about
https://web.dev/articles/vitals

## Phase 18 fresh lab results

Workflow 46650054715 measured the exact e8b0832 release: 12 completed, zero execution errors, six mobile review flags (performance 88, CLS 0.2372); desktop performance 98, CLS 0.084. LCP mobile 754–963 ms, desktop 244–304 ms. All SEO/accessibility scores 100. Phase 19 targets the shared delayed privacy panel; new measurements needed. Three-browser workflow 46650054703 and live verification 46650054660 passed.

## Phase 19 fresh lab results

Workflow 46658570891 verified exact release 9dbd8ac. All 12 lab runs completed with no execution errors. Mobile CLS 0 on all six routes (previously 0.2372); desktop CLS 0 on all six (previously 0.084). Mobile performance 100 on five routes, 93 on homepage; desktop 100 on all six. SEO and accessibility 100 on every run. Mobile LCP 780–1345 ms, desktop 228–288 ms. One homepage mobile TBT of 312 ms triggered review; other runs reported zero TBT. Repeat comparable home measurements before further optimization. This is laboratory evidence of layout improvement, not real-user CWV or search rank. Live verification 46658570737 and three-engine CI 46658570541 both passed.


## December 2 discovery improvement

Recorded Search Console snapshot (37 fresh inspections at 08:53 IST plus 14 retained observations): 19 indexed, 25 discovered but not indexed, 7 unknown; 4 of 7 articles indexed. Sitemap last processed Dec 1 20:49 IST: 50 URLs, zero warnings/errors. Release ea26b6e passed live verification for all 51 URLs. Latest Google report is a snapshot, not a live test or indexing guarantee. All indexable URLs were already reachable in the catalogue or archive; improve relevance, not link count alone.

- Three indexed articles now include contextual links within relevant sections to the pending Local LLM, AI Agents vs Agentic AI and LangGraph articles. LangGraph also joins the topic and related-content map.
- The homepage capability cards now link to relevant professional case studies, independent projects and two relevant service pages. No new landing pages or keyword-stuffed link blocks. All 31 project paths and seven article paths remain intact.
- Inspect these three articles in Google Search Console and request indexing once if the live test succeeds and there is no pending request. Then prioritize AI CV ranking, SuperGPT, CRM automation, unified AI, PDF Proof, StockZero, agent workflow QA, RAG service and Python backend service. Do not submit 32 URLs indiscriminately. Review after 7-14 days using new inspection results; investigate persistent exclusion and content differentiation if crawled but not indexed. Existing automated reporting continues; no Indexing API use for ordinary blog posts. Manual submission is not available through the current browser connection.
- Official guidance: https://developers.google.com/search/docs/crawling-indexing/links-crawlable and https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl . No search volume or ranking effect claimed.

## 2026-12-03 eligibility changes
Google's email reported an exclusion by noindex without specifying the affected URLs. The preceding production verification confirmed 55 indexable URLs. Make the existing resume and two previously excluded curated collections eligible, with expanded category context and resume-specific metadata. Keep the subscription page, 404 and internal system files intentionally excluded. Expect 58 indexable URLs if the content inventory has not changed; verify the deployed release before reporting success. Google indexing and issue validation remain unconfirmed.

## December 5 performance follow-up (2026-12-06)

The December 5 Lighthouse workflow 47543451477 completed 12 lab navigations with no execution errors. Only the mobile homepage triggered review: performance 88, total blocking time 492 ms, LCP 997 ms and CLS 0. All other measurements scored 100 for performance; all 12 scored 100 for SEO and accessibility with CLS 0. A single flagged navigation does not establish a persistent regression or its cause. The measurement script now performs three mobile homepage navigations, retains each report, records median performance/TBT/LCP and maximum TBT, and emits bounded diagnostic details for flagged samples. No review thresholds have been weakened. Use the resulting task and boot-up evidence to identify a repeatable bottleneck before changing the UI. The dashboard's December 1 PageSpeed snapshot is a separate older dataset.

Latest exact live release verification 47595991831 passed all 68 sitemap URLs, contact readiness and Node 24.23.0 on December 6. This does not establish Google indexing. The December 5 sheet had 64 tracked URLs, of which 22 were indexed; 39 live page checks passed and 25 were deferred. Keep dated inspection records distinct from newer CI evidence. Do not fabricate indexing status for new pages, redirect unidentified 404 requests, or interpret Tag Assistant sessions as organic demand. The reporting workbook is not modified by this repository.
