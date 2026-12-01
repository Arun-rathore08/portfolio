# SEO operating plan

Updated 2026-12-01. This is a maintenance plan, not a claim of guaranteed search rankings.

## Priorities and targeting
- Commercial: services hub, AI agent, RAG, voice AI, workflow automation and Python backend. Keep each page aligned with its own buyer intent and use relevant project evidence.
- Career: homepage, about, printable resume. Resume uses existing public profile facts only; noindex avoids competing with the About page. Do not copy the outdated static Resume.pdf.
- Editorial: global English audience. Rotate AI agents/MCP, RAG/evaluation, voice AI, automation, Python/backend, ML/data science and document engineering. Prioritize a query only when verified evidence supports demand and the article answers a distinct question. See Google Keyword Planner and Trends; do not mistake ad competition for organic difficulty.
- Blog cluster examples: LangGraph multi-agent architecture, n8n vs Python, RAG evaluation metrics, low-latency voice AI, pgvector semantic search, FastAPI AI backend, MCP vs A2A, Python data cleaning and AI agent testing. Existing articles cover AI agents vs agentic AI, MCP servers, RAG evaluation and PDF redaction: avoid duplicating them. For future posts add optional services array only where a service genuinely relates.

## Release checks
Run npm test (build plus audit). Verify live Netlify deployment, sitemap, robots, URL Inspection live result, canonical, links, and rich results for representative routes. Source-level validation cannot establish live HTTP status, Google indexing or field performance. Read Bing Site Scan errors before changing code based on that report. Do not repeatedly request recrawls. Use accurate lastmod dates, not daily build dates.

## Performance
Use PageSpeed Insights for homepage, services hub, representative service and blog article on mobile and desktop. Record lab results separately from CrUX field data. Field p75 targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1. No field data means insufficient data, not a pass. Keep scripts deferred, images sized, consent optional, no unnecessary third-party code. Inspect actual waterfall and layout shifts before optimizing.

## Measurement
Daily: read Page Indexing, Sitemaps, Sync Status and Search Daily in Portfolio Analytics Intelligence. Preserve errors and timestamps. GSC delayed finalized data is not realtime.
Weekly: review GSC query/page impressions, clicks and position; prioritize relevant terms with impressions and weak CTR. Review GA4 content events and contact clicks (intent, not confirmed leads), exclude known test traffic in analysis. Review Clarity scroll and interaction patterns; do not infer patterns from single sessions or sum overlapping export windows. Compare equivalent windows and note consent bias.
Monthly: assess landing-page traffic, organic visibility and real enquiries; refresh titles or copy only with evidence. Record changes and baseline before measuring outcomes. Review OAuth expiry and all scheduled trigger statuses.

## Deployment and link previews

Production builds run the full output audit before release. The public /deployment.json marker records only the Git commit SHA supplied by Netlify, UTC build time and page/article counts. It is excluded from the sitemap and served with noindex and no-store. Compare its commit to GitHub main before diagnosing stale deployments. If a Sheets preview looks older but the live HTML and deployed commit are current, leave canonical URLs unchanged: previews can be independently cached. Service metadata is aligned with expanded page content. Do not add cache-busting parameters to permanent SEO URLs. Netlify's edge cache is invalidated by deployment; retry the latest branch commit without cache only when the deploy itself is missing or faulty.

## Contact page local search (2026-12-01)

Use Indore, Madhya Pradesh, India in the visible contact location; Indore, India in the short title and shared footer. The Person schema uses city, region and country only; no invented street address or storefront. Contact-page intent: contact Arun Rathore, contact AI engineer in Indore, AI development enquiries, Python developer in Indore, project and career enquiries, technical collaboration. Keep the form and direct links prominent. Commercial service phrases such as AI agent development services belong primarily on the relevant service pages. Search result evidence (not verified search volumes): https://www.hariom-patil.in/ ; https://www.appwizards.in/contact ; https://pranavvishwakarma.vercel.app/ai-developer-indore ; https://www.indatos.com/our-services/ai-development-services-in-indore/ . Google title guidance: https://developers.google.com/search/docs/appearance/title-link . Avoid targeting generic contact form templates or unrelated city keywords. Validate actual demand using Search Console or Keyword Planner; no volume estimates inferred from SERP presence.
