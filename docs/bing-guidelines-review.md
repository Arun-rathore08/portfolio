# Bing Webmaster Guidelines review (2026-12-08)

## Implemented in this change
- Archive search includes every article when a visitor enters a query, without removing server-rendered pagination. No separate search URL or bot-specific content.
- Regression covers off-page articles, empty results and restoring archive pagination.
- IndexNow retries transient network/HTTP errors within a bounded build budget, respects Retry-After, logs response references when provided, and checkpoints accepted batches using existing Netlify cache.
- IndexNow 200/202 indicate submission acceptance, not indexing. Failed notifications remain non-fatal; cache loss may prevent retries and requires monitoring. No key rotation or forced resubmission.
- Sitemap freshness, metadata, crawlable links, robots and evidence remain governed by existing SEO tests. Preserve accurate publication and revision dates, stable canonical routes and redirects.

## Editorial and crawler review checklist
Before publication, verify intent, factual claims and sources; use original worked examples, distinguish illustrative from measured results, avoid artificial freshness or keyword repetition, and review overlap with existing articles. Human editorial approval must not be inferred from automated checks. For learning-project pages, assess individual value and backlink evidence before consolidation or noindex. Keep genuine public-safe evidence, limitations and descriptive visuals. Consider transcripts or scene descriptions for video after reviewing actual media.
Check Bing live URL access, reported crawl errors and IndexNow dashboard separately; API acceptance does not establish dashboard reporting or index coverage. Monitor Bing search impressions and AI citations if supported. No external profile or analytics API changes in this commit.
