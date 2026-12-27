# Arun Rathore: AI engineering portfolio

Dependency-free static site. Node.js 24 LTS (pinned to 24.23.0 in `.nvmrc` and Netlify); Netlify publishes `dist/` using `python3 scripts/prepare-images.py && REQUIRE_PROFILE_OPTIMIZATION=1 npm test`. The obsolete Nuxt application and its unused assets were removed from the current branch after the static build was verified. No framework runtime or dependency is required.

## Build and check

Run `nvm install && nvm use` from the repository root when using nvm, then `npm ci && npm test`. Serve `dist/` with any static HTTP server, e.g. `python3 -m http.server 8000 --directory dist`.

## Content

- `content/research.json`: curated entries for /research/. Add an existing project or article slug under `research-notes` or `case-studies`, with a short evidence-based summary. Canonical detail pages remain the source of full content.
- `content/seo-topics.json`: topic relationships, related project priorities, and homepage research and article selections.
- `content/projects.json`: case studies (slug, title, category, summary, stack, problem, contribution, approach, url).
- `content/posts/YYYY-MM-DD-slug.json`: one post per file. Fields: slug (lowercase kebab-case, unique), title, description, date (YYYY-MM-DD IST), category, sections (array of at least 3 objects with heading, paragraphs array, optional code string), sources (nonempty array of title and HTTPS url). See first post for example.
- Build regenerates homepage, project and blog indexes, individual case studies and articles, sitemap, robots, RSS, canonical and social metadata, structured data and 404. Main content is static HTML. Optional interface features use local JavaScript; Optional Google Analytics loads asynchronously only after consent.
- Publish only useful, source-verified articles; disclose AI assistance, do not fabricate firsthand experience, benchmark results, confidential client details or source links. Do not duplicate existing topics. If new post fails quality checks, skip publication.
- The printable /resume/ page is intentionally noindex. A downloadable updated résumé is pending verification. The outdated PDF has been removed from the current branch and was not part of the deployed static build; it remains in Git history.

## SEO after deploy

Verify production URLs and HTTP status; submit https://arunrathore.arunlabs.co.in/sitemap.xml in Google Search Console after verifying ownership. Check mobile performance and indexed pages, not assumed SEO scores.

## V2.1

Dedicated about, contact and service pages; expanded project case studies, category archives, paginated blog (12 posts/page), per-page filters, theme switch, breadcrumb navigation and JSON-LD, WebSite schema and generated PNG social card. Blog posts continue to use the same JSON format; optionally add `modified` (actual YYYY-MM-DD revision date). Search filters currently displayed archive cards; category links navigate the full topic archive. Single-post category pages are excluded from the sitemap and noindexed until a second post exists. Verify Netlify build, browser accessibility and Search Console separately. No claims of client results or unverified credentials.

## Editorial style
Use first-person singular (I, me, my) when Arun speaks about his portfolio, services, responsibilities or availability. Use collective pronouns only when the context clearly refers to an actual team, collaboration, a quoted speaker or an instructional example. Do not imply an agency or team where none is established.


Use natural, clear prose. Do not use em dashes (U+2014) in published content, including titles, metadata, headings, body copy and source labels. Prefer complete sentences, commas, colons or ordinary hyphens where appropriate. The static renderer rejects content containing this character. Verify articles before committing so daily publishing cannot break the production build.

## Blog voice and editing

Write for engineers who want to solve a specific problem. Start with a concrete scenario or question, explain the technical trade-offs in plain language, and use small worked examples when useful. Avoid generic introductions, repetitive summaries, stock phrases, inflated claims and unnecessary jargon. Vary sentence length naturally. Do not invent first-person experiences, benchmarks, client results or source material. Clearly identify illustrative examples and preserve the site's AI-assisted editorial disclosure. Before publishing, read the full article for clarity, verify factual claims and references, and check the editorial punctuation rule.

## IndexNow after production deployment

The build publishes the IndexNow ownership key and a noindex JSON manifest of canonical sitemap URLs with SHA-256 content hashes. The local Netlify plugin runs after a successful production deploy, verifies the live manifest and key at the canonical hostname, and submits added, changed or removed URLs to https://api.indexnow.org/indexnow. The initial deployment submits all current indexable pages. Previews, branch builds, local builds and unchanged pages are skipped. Notification failures are logged without failing the deployed website. A best-effort build cache retains the previous accepted manifest for retry on a later deployment; if the cache is unavailable, the previous live manifest is used instead. The key is public ownership proof, not a private credential. Set INDEXNOW_DISABLED=true to disable submission. Check Netlify deploy logs for [IndexNow] and HTTP 200 or 202; 202 means key validation is pending, and neither response guarantees indexing. Google Search Console and the XML sitemap remain separate. No extra package is required.


## Privacy and optional analytics

The shared template links to /privacy/ and shows a first-party consent choice on every page. Consent is remembered in localStorage for 180 days; unknown, expired or rejected consent blocks the Google script completely. Rejecting an active session disables GA4, clears accessible host analytics cookies and reloads the page to unload the tag. Cross-tab preference changes use storage events. No analytics loads on localhost or deploy previews. No JavaScript means no analytics. Analytics cookies are configured for 90 days without automatic renewal.

For owner/internal testing, open `/#analytics-exclude` on the production hostname and confirm the browser-local preference. It persists across normal browsing sessions and blocks the entire analytics container before it loads, including GA4 and Clarity. Open `/#analytics-restore` and confirm to remove the exclusion; the existing consent choice still controls analytics. Commands are consumed from the fragment and the flag never enters analytics payloads. Repeat per browser profile and after clearing site data. Already recorded visits cannot be removed by this setting. No IP address or shared network exclusion is required.

The site loads container GTM-M6NPMK34 only after analytics permission, replacing the direct Google tag for GA4 destination G-PSCKNXMB4E. Do not install both. Advertising consent remains denied; Google signals and ad personalization must remain disabled in the container configuration. The container must be published with the configuration below before it can collect analytics. Canonical page URLs (no query strings or fragments) and origin-only referrers reduce data exposure but may reduce campaign attribution. GA4 enhanced measurement can still collect extra parameters; in the GA4 web stream turn off site search, outbound clicks and form interactions to avoid collecting raw search terms, links or inputs. Keep email redaction enabled and review other enhanced measurement options, Google signals, advertising, data sharing and retention settings in Analytics. The repository does not configure those account settings.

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

## GTM migration and container contract

The first-party consent script queues denied defaults, grants analytics storage only after explicit or remembered permission, sets sanitized `page_location` and origin-only `page_referrer`, and loads GTM-M6NPMK34 once. No unconditional GTM snippet or noscript iframe is installed. It pushes `analytics_consent_granted` after the bootstrap event. Configure the GA4 base tag to fire once per page on that custom event only, require `analytics_storage`, and retain send_page_view=true, allow_google_signals=false, allow_ad_personalization_signals=false, cookie_expires=7776000, cookie_update=false, cookie_flags=SameSite=Lax;Secure. Map page_location and page_referrer to their Data Layer Variables. The GA4 custom event tag must require analytics_storage and fire once per matching event using the anchored allowlist `^(project_view|service_view|github_click|linkedin_click|contact_click|blog_read)$`. Map Event to event name and the five DLVs to content_type, content_slug, contact_method, page_location and page_referrer. Explicit nulls reset optional event fields to prevent stale data. Keep user-provided data disabled, browser-history page views, outbound clicks, form interactions and video tracking off. Keep normal page views, scrolls and downloads as configured; disable site search in GA4. Review other automatic collection and privacy settings. Do not add advertising or Clarity tags without separate review and appropriate consent. On withdrawal, analytics is disabled, the consent update is queued, accessible GA cookies are cleared and the page reloads. Verify GTM Preview and GA4 DebugView before considering the migration complete. An unpublished or misconfigured container will not reliably deliver analytics; do not add the direct tag back alongside GTM. Roll back the code to the previous direct-only implementation if required. References: https://developers.google.com/tag-platform/security/guides/consent and https://developers.google.com/tag-platform/tag-manager/datalayer.

### Portfolio editorial standards: search intent and technical depth

- Write for a defined audience and answer the central question early. Use descriptive search-focused titles and headings, natural keywords, and plain English.
- Prioritize original engineering explanations, trade-offs, practical examples, limitations and lessons. Never imply personal implementation experience or measured results without evidence.
- Concept explainers, comparisons, industry analysis and business use cases should use prose, examples, diagrams or comparisons rather than source code. Include code only in explicitly implementation-focused tutorials or debugging guides when it is essential and tested against the documented dependency version. Do not add code to increase length.
- Verify technical claims against official documentation, distinguish hypothetical examples from results, preserve original publication dates and existing URLs, and add a revision date for substantive changes. Keep the AI-assisted disclosure.
- Use keyword research to guide topic selection, not to force repeated phrases or fabricate traffic numbers. Review the final article for readability, accuracy and search intent before committing.

References: [Google people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Writing for Developers](https://livebook.manning.com/learn/concepts/engineering-blog-post--domain-concept/writing-for-developers).

## Clarity consent integration (pending GTM publication)

The shared analytics choice now explicitly covers GA4 and Microsoft Clarity heatmaps and session recordings. The v2 preference key requires fresh consent; v1 permission is not reused. Existing GA4 triggers remain unchanged. The site queues a separate `clarity_consent_granted` event only after v2 consent, on production HTTPS only. Configure project zlsd9ncqpg in GTM using this exact custom event, once per page, requiring analytics_storage. Never use an All Pages trigger or add a direct Clarity snippet. Keep ad consent denied and ensure the Clarity Consent Mode integration respects analytics granted / advertising denied. Verify strict masking and query masking have taken effect before publishing. On withdrawal the site queues denied Google consent and, if available, Clarity consentv2 denial, clears accessible _ga, _clck and _clsk cookies and reloads. Old tabs running old code cannot authorize the new tag because they lack the Clarity-specific event. Test no requests before consent, after rejection and after withdrawal, fresh consent migration, cookie cleanup, cross-tab behavior and both GA4 and Clarity in Preview before publishing. The site code alone does not install Clarity. Review actual recordings, cookie behavior and provider privacy settings before production use.

## Commercial SEO and service content

Service landing pages use separate search intent, useful use cases, implementation steps, deliverables, evaluation criteria, requirements and visible FAQs. Keep promises and metrics evidence-based; do not present hypothetical service designs as completed client projects. The homepage links directly to all services; project detail links derive from service project mappings. Current article links derive from curated service article mappings; new articles may optionally declare a `services` array of relevant existing service slugs (avoid irrelevant promotional links). Service and hub modification dates reflect substantive edits, not daily rebuilds. FAQ content is visible native HTML details, without a promise of FAQ rich results. Preserve routes, canonical URLs, analytics consent and indexing directives. No resume is published until the current version is approved.

## SEO maintenance

Run `npm test` for the site build and automated source/output audit. See [SEO operating plan](docs/seo-operating-plan.md). The printable `/resume/` uses existing public profile details and is intentionally noindex, follow. It does not publish the legacy PDF.


## Contact enquiry form

See [contact form setup](docs/contact-form-setup.md) for private spreadsheet integration, server-side settings, activation and confirmed-submission analytics. The new contact project is independent of the existing analytics script. The production build includes contact validation tests.

## Topic clusters and contextual links

`content/seo-topics.json` records project and article topical relationships. Existing curated article mappings take priority; a new article may optionally specify `projects` as an array of existing project slugs (empty array intentionally suppresses project recommendations). If absent, distinctive technical-term matching provides a limited fallback. `services` remains an optional array of existing service slugs. Do not add unrelated links or create keyword-variant pages. See `docs/seo-url-map.md` and `docs/seo-operating-plan.md`. The SEO audit checks homepage crawl reachability and link integrity.

## Browser regression testing

Run the ordinary dependency-free `npm ci && npm test` first. With the pinned Node 24 version, install optional test dependencies using `npm install --no-save --package-lock=false playwright@1.65.1 @axe-core/playwright@4.14.1`, then `npx playwright install chromium` and `npm run test:browser`. The suite serves dist on a loopback port, uses synthetic contact responses, blocks external requests and does not need production secrets. `BROWSER_EXECUTABLE` can point to a compatible Chromium executable. GitHub Actions runs these checks separately from Netlify. Automated accessibility checks do not certify WCAG conformance. Verify keyboard, screen-reader, zoom and real-device behavior manually; use PageSpeed Insights and CrUX for production performance.

## Analytics review

See `docs/analytics-review.md` for baseline, event definitions and review cadence. `npm run test:analytics` runs dependency-free first-party analytics regression checks in a simulated browser environment. It sends no tracking requests and does not verify live GTM configuration.

## Profile image optimization and live release check

Netlify and browser CI use Python 3.12 and the pinned Pillow version in `requirements.txt` to create 240px and 480px square JPEG/WebP images from `static/ar.jpeg`. The original remains in Git; the stable public JPEG URL is retained. Run `python -m pip install -r requirements.txt` and `python scripts/prepare-images.py` locally, then `npm test`. Ordinary Node-only builds can use the original fallback if no fresh derivatives exist. The production build requires valid derivatives. Check `deployment.json` for actual generated byte sizes. To verify production from a network-enabled environment, run `npm run verify:live -- <exact-main-SHA>` or manually run the Live release verification GitHub workflow on main. It checks the release marker, sitemap, seven public routes and four image responses without submitting an enquiry. It fails on a stale release; rerun after deployment, not by changing the expected SHA to an older release.

Contact notifications are optional and require deploying the updated standalone Apps Script; see [contact setup](docs/contact-form-setup.md). Security headers and production verification are documented in [security release checks](docs/security-release-checks.md). The canonical host is configured in `config/site.json`.

Article sections may optionally include a `table` object with `caption`, `columns` (strings) and `rows` (equal-length arrays of strings). Use technical tables or short code examples only when they help explain a concept. Explicitly identify synthetic examples, illustrative calculations and unexecuted experiment procedures; never imply fabricated project results.

## Static build architecture

`build.cjs` is the stable CLI. `lib/build-site.cjs` reads content and coordinates the build; `lib/render-site.cjs` renders deterministic static output. Page registration lives in `templates/` (home, projects, about/resume, contact, services, blog and system pages). `templates/layout.cjs` owns metadata, structured data and shared layout. Supporting modules handle content validation, technical topic links, project cards, service helpers, search output, asset preparation/publication and release manifests. `content/profile.json` centralizes shared identity fields and `content/project-topics.json` defines project filter labels. Keep article JSON schema and npm entry points stable. `npm run test:architecture` checks determinism, profile variants, pagination and invalid content without writing fixtures to disk. Production build, verification, contact and analytics tests are unchanged.

See [repository maintenance](docs/repository-maintenance.md) for the legacy-file removal inventory, image metadata safeguards and remaining source-asset privacy considerations.

## Expanded release verification

See [production verification](docs/production-verification.md). Browser CI now runs Chromium, Firefox and WebKit; to run an individual engine locally install it with `npx playwright install <engine>` and set `BROWSER_ENGINE` before `npm run test:browser` (default Chromium). `npm run verify:live -- <exact-main-SHA>` compares all sitemap pages with the current renderer and checks headers, redirects, images and read-only contact readiness. GitHub runs the live check on main pushes with bounded deployment retries. `npm run verify:links` reviews external HTTP reachability; findings require manual interpretation. No real contact submission or analytics tracking occurs in these checks.

For current release performance, use the [indexing and performance review](docs/indexing-review.md) and the Live performance baseline workflow. It records Lighthouse lab metrics for six pages on mobile and desktop without user analytics, compares the exact production commit, and saves JSON artifacts. With Lighthouse installed, `npm run verify:performance -- <exact-main-SHA>` runs the same measurement. This is not a replacement for Search Console inspection or PageSpeed field data.

See [project visual evidence](docs/project-visual-evidence.md) for source provenance and visual limitations. The public case-study SVGs are small static assets; the exact original synthetic PDF report is rendered into a Chromium CI screenshot artifact only.

### Node.js security maintenance

Use the exact `.nvmrc` release for local builds and GitHub Actions. Keep the Netlify `NODE_VERSION` setting, `package.json` and `package-lock.json` engine minimum in sync when applying a security patch. The contact function bundle targets Node 24; Netlify manages the serverless runtime's patch updates separately from the build version. Check the official Node.js security announcements at https://nodejs.org/en/blog/vulnerability and validate a fresh deployment after each update. The December 9, 2026 security release was announced but not available on December 5; apply its Node 24 patch once officially published.

## Domain migration

The canonical origin is now https://arunrathore.arunlabs.co.in. The old Netlify origin remains attached; generated host-specific permanent redirects preserve published paths and legacy aliases. Existing route slugs and editorial keyword targets are unchanged. See [domain migration checklist](docs/domain-migration.md). Verify the production release before submitting the new sitemap or changing account-level settings.
