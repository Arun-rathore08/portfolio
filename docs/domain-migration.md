# Portfolio domain migration (2026-12-07)

Old origin: https://arunrathore.netlify.app
New origin: https://arunrathore.arunlabs.co.in

Owner supplied successful IPv4 and IPv6 HTTPS HTTP 200 checks. Root domain is not part of this move.

## Repository changes
- Central canonical origin controls HTML canonicals, Open Graph, structured data, sitemap, robots, RSS, analytics location and contact API origin.
- IndexNow uses the new origin; historical cached old-host manifests are rejected by host validation and the existing plugin verifies the new live manifest before submission.
- Explicit forced 301 rules map old-host pages (including slashless variants), legacy aliases and discovery files to corresponding new URLs. Explicit generated `index.html` filenames on both hosts also redirect to the new slash-terminated canonical, including `/index.html` to the homepage. Unknown routes, verification files and API endpoints are excluded. Keep the old hostname attached.
- Live release checks verify new-host pages and redirects against the exact main commit.
- No content or keyword retargeting; no new email hosting setup.

## Release gates
1. Browser regression and Netlify preview build pass.
2. Merge and verify production commit, canonical URLs, sitemap, robots, RSS, redirects and GET contact readiness. Check a representative query string and redirects without loops.
3. In Google Search Console verify new URL-prefix property (https://arunrathore.arunlabs.co.in/) or appropriate domain property by DNS TXT. Keep old property verified. Submit new sitemap and use Change of Address from the old property if eligible. Keep permanent redirects at least one year.
4. Add new site to Bing Webmaster Tools, verify ownership and submit sitemap; inspect IndexNow deployment log. Accepted notification is not indexing.
5. Preserve existing GA4 property/measurement ID and GTM container. Update web stream website URL, hostname filters and any GTM triggers/allowlists, Clarity site URL/domain filters and UET configuration as appropriate. Consent must be collected independently on the new hostname; verify debug events and exclude internal test data.
6. Verify contact form readiness without sending a test message; if needed perform one labelled test with owner approval and exclude from reports.
7. Update public GitHub/LinkedIn portfolio links, editorial schedule and tracker configuration. Preserve historical rows under old URLs; add new-host observations separately.
8. Monitor indexing and traffic on both properties. Do not assert indexing has transferred until verified.

References: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes and https://docs.netlify.com/manage/routing/redirects/overview/ .
