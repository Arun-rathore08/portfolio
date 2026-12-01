# Analytics and SEO continuous improvement

Updated 2026-12-01. This is a review process, not a claim of traffic growth.

## Sources and baseline

Use the existing private Portfolio Analytics Intelligence spreadsheet and its formula-driven SEO Improvement tab. No new API polling. Check Sync Status and source timestamps first. GA4 is a rolling 28-day window including today; Search Console uses finalized 28-day data ending approximately three days earlier; Clarity uses rolling 24/72-hour exports. Compare like windows. Missing rows and denied consent are not zeros.

- GA4 synced at 12:31 IST: 14 active users, 21 sessions, 96 page views, 11 engaged sessions (52.4%). Five contact clicks, four service views, one project view, one engaged blog read, two GitHub clicks, three LinkedIn clicks. No contact_submit row returned. Consent-dependent counts may include test activity.
- GSC finalized reports synced at 08:39 IST returned no daily, query or page rows. Inspection sample at 08:09 IST: 14 submitted and indexed, nine unknown and seven discovered but not indexed, of 30 URLs.
- PageSpeed at 08:44 IST: eight lab checks on four URLs, mobile/desktop performance 99–100, accessibility and SEO 100, LCP 217–766ms, CLS 0–0.023, TBT 0ms. No URL field INP values. These predate later releases.
- Live release snapshot at 10:24 IST: commit ad68933a5401ebe174ab7e29d6167e36195d696c, 49 sitemap URLs, five articles; ten URLs not checked. Compare against current main before claiming deployment.
- Phase 6 browser workflow passed: https://github.com/Arun-rathore08/portfolio/actions/runs/46598150892 .

## Event contract

Keep current event names. contact_click indicates navigation/email intent; contact_submit fires on a successful new save, excluding duplicate responses, and is sent to analytics only with consent. No email clicks or invalid forms counted as leads. Reconcile aggregate saved enquiries separately with consented events; never transmit name, email, message, request ID or form inputs. Reported GTM version 3 lists GA4 destination, custom event and Clarity tags, but does not establish trigger conditions or downstream data collection. Verify contact_submit delivery in DebugView and designate it a key event after verification. If mapping to Google's recommended generate_lead later, avoid double counting. Test consent, withdrawal and absence of Clarity activation event on contact. First-party payload tests do not certify vendor tracking. Never submit a real enquiry in regression tests.

## Review cadence

Daily: verify sync health, sitemap, latest live release and inspection status. Check actual URL and canonical before requesting indexing; no repeated indiscriminate submission.
Weekly: examine query/page impressions, clicks, GA4 content events and lead intent. Investigate meaningful impressions with weak CTR in comparable periods and positions; do not change titles on sparse data. Query-only and page-only reports cannot establish query-to-page overlap; inspect combined dimensions in GSC. Clarity exports must be compared by consistent segment/window; do not sum metric breakdowns or generalize from small samples.
Monthly: refresh dated keyword evidence, evaluate commercial versus informational intent, organic landing pages and real enquiries. Use genuine technical project profiles, writing and documentation for relevant backlinks; avoid link schemes. Preserve URLs and editorial schedule.

## References and demand

https://developers.google.com/search/docs/monitor-debug/google-analytics-search-console
https://developers.google.com/search/blog/2022/10/performance-data-deep-dive
https://support.google.com/analytics/answer/12966437
https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-data-export-api (ten requests per project per day; preserve existing batches).
Rechecked Dec 1: Builders HQ Google Ads-derived worldwide MCP server 201K/month, Oct 2025–Sep 2026, source fetched Nov 11 (https://buildershq.net/keywords). Skopx April 2026 Ahrefs US AI agent development services 1,900/month, reported KD 3 (https://github.com/skopx/ai-seo-keywords). These are estimates, not measured portfolio traffic or rank guarantees. Exact project/service long-tail volumes remain unverified. Preserve existing keyword mapping and formulas.

## Phase 17 verification baseline (2026-12-01)

The latest read of the existing reporting sheet still shows 5 contact_click events and no contact_submit row (GA4 Events last successful sync 07:01 UTC / 12:31 IST). GTM Configuration last sync 03:09 UTC / 08:39 IST lists live version 3 with destination, custom event and Clarity tags; the export does not include the trigger regex or key-event settings. The contact sheet has one timestamped record, but its origin and measurement window are not established. Do not divide those unrelated counts to calculate a conversion rate, infer zero leads from a missing analytics event, or read private enquiry contents into analytics. Separate confirmed first-party saves, consented analytics, and verified email receipt. Phase 16 live release verification passed at 12:01 UTC / 17:31 IST; the dashboard's historical deployment snapshot remains older. The new Phase 17 intercepted browser checks exercise the actual form and analytics scripts together at the production origin without network traffic. They verify error/duplicate suppression, exactly one new-save event when granted, no conversion when denied, no visitor inputs in dataLayer, and no Clarity activation event on contact. They cannot certify live vendor tags. Follow the owner preflight and authorized live acceptance instructions in docs/contact-form-setup.md.
