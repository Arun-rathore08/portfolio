# Arun Rathore: AI engineering portfolio

Dependency-free static site. Node 18+; Netlify publishes `dist/` using `npm run build`. The legacy Nuxt files remain in the repository but are not used by the new build.

## Build and check

Run `npm ci && npm test`. Serve `dist/` with any static HTTP server, e.g. `python3 -m http.server 8000 --directory dist`.

## Content

- `content/projects.json`: case studies (slug, title, category, summary, stack, problem, contribution, approach, url).
- `content/posts/YYYY-MM-DD-slug.json`: one post per file. Fields: slug (lowercase kebab-case, unique), title, description, date (YYYY-MM-DD IST), category, sections (array of at least 3 objects with heading, paragraphs array, optional code string), sources (nonempty array of title and HTTPS url). See first post for example.
- Build regenerates homepage, project and blog indexes, individual case studies and articles, sitemap, robots, RSS, canonical and social metadata, structured data and 404. Main content is static HTML. Optional interface features use local JavaScript; Optional Google Analytics loads asynchronously only after consent.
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


## Privacy and optional analytics

The shared template links to /privacy/ and shows a first-party consent choice on every page. Consent is remembered in localStorage for 180 days; unknown, expired or rejected consent blocks the Google script completely. Rejecting an active session disables GA4, clears accessible host analytics cookies and reloads the page to unload the tag. Cross-tab preference changes use storage events. No analytics loads on localhost or deploy previews. No JavaScript means no analytics. Analytics cookies are configured for 90 days without automatic renewal.

The previously installed GTM-5DLP9N43 snippet is replaced by the direct Google tag for its verified GA4 destination G-PSCKNXMB4E. Do not install both. Advertising consent remains denied and Google signals/ad personalization are disabled in the site configuration. Canonical page URLs (no query strings or fragments) and origin-only referrers reduce data exposure but may reduce campaign attribution. GA4 enhanced measurement can still collect extra parameters; in the GA4 web stream turn off site search, outbound clicks and form interactions to avoid collecting raw search terms, links or inputs. Keep email redaction enabled and review other enhanced measurement options, Google signals, advertising, data sharing and retention settings in Analytics. The repository does not configure those account settings.

| Event | Trigger | Custom parameters |
| --- | --- | --- |
| project_view | Project detail page, once per load | content_type, content_slug |
| service_view | Service detail page, once per load | content_type, content_slug |
| github_click | GitHub link click | content_type, content_slug when applicable |
| linkedin_click | LinkedIn link click | content_type, content_slug when applicable |
| contact_click | Email link or internal contact page link click | content_type, content_slug when applicable, contact_method |
| blog_read | 45 seconds of visible article time and at least 75% article progress, once per load | content_type, content_slug |

Normal GA4 page views remain enabled. No message text, email address, clicked URL or arbitrary visitor input is included in custom event payloads. contact_click records an action, not a completed lead. The read threshold is an approximation, not proof someone read the article. Consent withdrawal stops future collection; previously sent data is unaffected. For reporting register event-scoped custom dimensions content_type, content_slug and contact_method. Mark contact_click as a key event only if click intent is the intended metric, not a completed enquiry.

Verify in a clean browser: before consent and after Reject, no Google analytics script or collect requests; Allow sends one page_view and appropriate custom events; changing Privacy settings to Reject removes accessible _ga cookies and stops requests after reload. Test light/dark and mobile, storage expiry, cross-tab preferences, and DebugView. The privacy notice is an implementation-specific draft, not a legal compliance certification; review actual provider/account retention, disclosures and applicable requirements.

## Search-driven editorial strategy

Aim for up to two distinct articles per IST date, one per scheduled run. Research actual query demand before writing using Google Trends, credible dated keyword estimates and related queries when available. Distinguish search volumes from relative interest or developer popularity; never invent metrics. Rotate AI agents, generative AI, MCP, RAG, Python, ML, data science, computer vision, backend APIs, SQL, automation, security and related technology. Prefer specific search intent and useful examples over broad competitive keywords. Use a descriptive title, natural description, descriptive headings, a stable unique slug, relevant categories, source links and relevant internal links. The homepage and blog explain the breadth of the portfolio using real project evidence. Google does not use the meta keywords tag for ranking; do not add hidden keyword lists or produce near-duplicate pages for query variations. Do not imply credentials or work not established by the public portfolio. Quality and accuracy take precedence over the publishing quota. Reference: https://developers.google.com/search/docs/fundamentals/creating-helpful-content and https://developers.google.com/search/docs/essentials/spam-policies.

## Page copy and SEO fields

Project and service records may define `heading`, `summary`, `description`, `seoTitle` and `seoDescription` separately. Project cards use the short summary, detail pages use the heading and introduction, and page metadata uses the SEO title and description. Existing field fallbacks remain supported. Keep slugs stable and claims consistent with documented work. Category descriptions may be tailored by topic; unknown categories receive a topic-specific fallback. Single-article category archives remain noindex.

## Reader-friendly, search-driven article standards

SEO is a primary editorial objective. Before choosing an article, compare relevant Google search queries, long-tail questions and current trend or credible dated keyword-volume evidence. Prefer the highest-demand relevant query whose intent the article can genuinely satisfy and for which the site can realistically compete. Record the market, source, date and evidence limitations in the editorial tracker. Do not invent search volume or treat relative Google Trends scores as absolute counts.

Use the primary query naturally in the title/H1, preferably near the beginning, and in the introduction and meta description where appropriate. Use related high-interest questions and phrases in descriptive section headings (H2). Keep headings meaningful, avoid clickbait and never force exact-match repetition or unrelated high-volume keywords. Write for a global English-speaking audience in straightforward, understandable language. Define unfamiliar technical terms and abbreviations at first use, use concise paragraphs, concrete examples and step-by-step explanations when useful. Include code only when it adds practical value and explain what it does. Avoid unexplained jargon, filler, em dashes and artificial keyword repetition. Accuracy, readability and satisfying search intent are mandatory alongside SEO. Check for overlapping existing articles, relevant internal links, source validity, title and heading quality, metadata and reader comprehension before publishing. Preserve the AI-assisted editorial disclosure.
