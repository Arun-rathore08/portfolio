# Arun Rathore: AI engineering portfolio

Dependency-free static site. Node 18+; Netlify publishes `dist/` using `npm run build`. The legacy Nuxt files remain in the repository but are not used by the new build.

## Build and check

Run `npm ci && npm test`. Serve `dist/` with any static HTTP server, e.g. `python3 -m http.server 8000 --directory dist`.

## Content

- `content/projects.json`: case studies (slug, title, category, summary, stack, problem, contribution, approach, url).
- `content/posts/YYYY-MM-DD-slug.json`: one post per file. Fields: slug (lowercase kebab-case, unique), title, description, date (YYYY-MM-DD IST), category, sections (array of at least 3 objects with heading, paragraphs array, optional code string), sources (nonempty array of title and HTTPS url). See first post for example.
- Build regenerates homepage, project and blog indexes, individual case studies and articles, sitemap, robots, RSS, canonical and social metadata, structured data and 404. Main content is static HTML. Optional interface features use local JavaScript; Google Tag Manager loads asynchronously for analytics configuration.
- Publish only useful, source-verified articles; disclose AI assistance, do not fabricate firsthand experience, benchmark results, confidential client details or source links. Do not duplicate existing topics. If new post fails quality checks, skip publication.
- The résumé page and links are disabled until an up-to-date résumé is supplied and verified. The old PDF is retained in Git history and is not included in the deployed build.

## SEO after deploy

Verify production URLs and HTTP status; submit https://arunrathore.netlify.app/sitemap.xml in Google Search Console after verifying ownership. Check mobile performance and indexed pages, not assumed SEO scores.

## V2.1

Dedicated about, contact and service pages; expanded project case studies, category archives, paginated blog (12 posts/page), per-page filters, theme switch, breadcrumb navigation and JSON-LD, WebSite schema and generated PNG social card. Blog posts continue to use the same JSON format; optionally add `modified` (actual YYYY-MM-DD revision date). Search filters currently displayed archive cards; category links navigate the full topic archive. Single-post category pages are excluded from the sitemap and noindexed until a second post exists. Verify Netlify build, browser accessibility and Search Console separately. No claims of client results or unverified credentials.

## Editorial style

Use natural, clear prose. Do not use em dashes (U+2014) in published content, including titles, metadata, headings, body copy and source labels. Prefer complete sentences, commas, colons or ordinary hyphens where appropriate. The static renderer rejects content containing this character. Verify articles before committing so daily publishing cannot break the production build.

## Blog voice and editing

Write for engineers who want to solve a specific problem. Start with a concrete scenario or question, explain the technical trade-offs in plain language, and use small worked examples when useful. Avoid generic introductions, repetitive summaries, stock phrases, inflated claims and unnecessary jargon. Vary sentence length naturally. Do not invent first-person experiences, benchmarks, client results or source material. Clearly identify illustrative examples and preserve the site's AI-assisted editorial disclosure. Before publishing, read the full article for clarity, verify factual claims and references, and check the editorial punctuation rule.

## IndexNow after production deployment

The build publishes the IndexNow ownership key and a noindex JSON manifest of canonical sitemap URLs with SHA-256 content hashes. The local Netlify plugin runs after a successful production deploy, verifies the live manifest and key at the canonical hostname, and submits added, changed or removed URLs to https://api.indexnow.org/indexnow. The initial deployment submits all current indexable pages. Previews, branch builds, local builds and unchanged pages are skipped. Notification failures are logged without failing the deployed website. A best-effort build cache retains the previous accepted manifest for retry on a later deployment; if the cache is unavailable, the previous live manifest is used instead. The key is public ownership proof, not a private credential. Set INDEXNOW_DISABLED=true to disable submission. Check Netlify deploy logs for [IndexNow] and HTTP 200 or 202; 202 means key validation is pending, and neither response guarantees indexing. Google Search Console and the XML sitemap remain separate. No extra package is required.

## Google Tag Manager

The shared HTML template includes the current Google Tag Manager installation snippet for container `GTM-5DLP9N43`, supplied by the site owner. The container is not itself a GA4 measurement ID. Configure the intended GA4 destination in Tag Manager, review privacy disclosures and consent requirements before enabling analytics or advertising tags, preview the configuration, and publish it. Verify actual events in GA4 Realtime. Avoid installing a second GA4 tag for the same destination and do not send personally identifiable information to Analytics. No analytics events or advertising tags are configured by this repository change.
