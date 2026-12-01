# Repository maintenance and legacy asset cleanup

Updated 2026-12-01.

## Architecture and compatibility

The static website replaces the inactive Nuxt application. The production path uses build.cjs, lib/, templates/, content/, site/, scripts/, Netlify functions and the IndexNow plugin. Keep all page routes, canonical metadata, public article data, generated favicon, RSS, redirect rules, Google verification file, profile image URL and existing unversioned CSS/JS compatibility aliases. The refactor was compared against the previous renderer in both portrait modes and with synthetic pagination fixtures: 59, 59 and 69 output files respectively matched exactly. The npm test command now includes deterministic rendering and validation tests. The previous renderer remains in Git history.

## Removed legacy files

42 files totaling 9,461,781 bytes in the previous tree. They were not copied to the current dist build. The old favicon file is unused because site/favicon.cjs generates the current favicon. Existing public routes and active asset paths are retained. The inactive source and assets can be recovered from commit 25ac535e81eae9521807ebc49b191ebdeea5b370 if needed.

| File | Previous bytes |
| --- | ---: |
| assets/css/tailwind.css | 5909 |
| components/NuxtLogo.vue | 1317 |
| components/Tutorial.vue | 6399 |
| nuxt.config.js | 1238 |
| pages/index.vue | 21456 |
| stackbit.config.ts | 264 |
| static/Resume.pdf | 71443 |
| static/Screenshot from 2024-09-24 14-22-06.png | 4378 |
| static/Screenshot from 2024-09-24 14-22-40.png | 124304 |
| static/Screenshot from 2024-09-24 14-23-47.png | 89949 |
| static/ai.png | 1188128 |
| static/api.png | 110139 |
| static/ar.jpg | 6584264 |
| static/backend.png | 93391 |
| static/bootstrap.png | 22061 |
| static/css.png | 5623 |
| static/database.png | 115720 |
| static/django.png | 20621 |
| static/drf.png | 63244 |
| static/email.png | 14733 |
| static/favicon.ico | 8636 |
| static/frontend.png | 96134 |
| static/fullstack.png | 135714 |
| static/github.png | 29257 |
| static/gmail.png | 10454 |
| static/hotel.png | 90249 |
| static/html.png | 10096 |
| static/javascript.png | 5124 |
| static/linkedin.png | 11481 |
| static/logo.png | 26094 |
| static/manage.png | 66399 |
| static/mongo.png | 22697 |
| static/mysql.png | 48588 |
| static/nuxt.png | 23940 |
| static/postgre.png | 52918 |
| static/postman.png | 28231 |
| static/python.png | 15046 |
| static/tailwind.png | 77404 |
| static/todo.png | 43722 |
| static/vscode.png | 22121 |
| static/webapp.png | 92495 |
| store/README.md | 400 |

## Privacy and retention

The old resume and oversized alternate image have been removed from the current branch, not erased from Git history. Git object storage, clones and earlier public copies may still contain them. This is not a history rewrite or proof of permanent removal. The active source static/ar.jpeg remains necessary for image generation. The connector could not retrieve the binary source for inspection or metadata removal; therefore the exact source metadata remains unverified. Production requires optimized JPEG and WebP variants; the build now explicitly clears inherited metadata after orientation correction and checks EXIF, XMP and comment-related fields on decoded derivatives. No profile crop change was made. The original source JPEG can still contain metadata in the public repository; prepare a reviewed sanitized replacement locally before committing, and assess whether any historical sensitive information warrants a separately authorized history rewrite. The optional Node-only development build retains its original-image fallback; do not publish it to production. Do not delete the Google verification file, active portrait, generated icon code, or analytics and contact integrations.

## SEO and release

No page content, keyword targets, dates or URLs have been changed by the cleanup. Repository size reduction is not a measured improvement in website page load or search rankings. Run npm test and the browser regression workflow before claiming release success. Confirm production separately using the exact deployed commit.
