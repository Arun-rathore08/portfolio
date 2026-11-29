# Arun Rathore — AI engineering portfolio

Dependency-free static site. Node 18+; Netlify publishes `dist/` using `npm run build`. The legacy Nuxt files remain in the repository but are not used by the new build.

## Build and check

Run `npm ci && npm test`. Serve `dist/` with any static HTTP server, e.g. `python3 -m http.server 8000 --directory dist`.

## Content

- `content/projects.json`: case studies (slug, title, category, summary, stack, problem, contribution, approach, url).
- `content/posts/YYYY-MM-DD-slug.json`: one post per file. Fields: slug (lowercase kebab-case, unique), title, description, date (YYYY-MM-DD IST), category, sections (array of at least 3 objects with heading, paragraphs array, optional code string), sources (nonempty array of title and HTTPS url). See first post for example.
- Build regenerates homepage, project and blog indexes, individual case studies and articles, sitemap, robots, RSS, canonical and social metadata, structured data and 404. No runtime JS, external fonts, tracking, or third-party API needed.
- Publish only useful, source-verified articles; disclose AI assistance, do not fabricate firsthand experience, benchmark results, confidential client details or source links. Do not duplicate existing topics. If new post fails quality checks, skip publication.
- Resume PDF is not linked until its current contents can be verified; prior assets are preserved in Git.

## SEO after deploy

Verify production URLs and HTTP status; submit https://arunrathore.netlify.app/sitemap.xml in Google Search Console after verifying ownership. Check mobile performance and indexed pages, not assumed SEO scores.
