# Stitch responsive portfolio design

Source: user-provided stitch_website_redesign_assistant.zip, exported December 4, 2026. The archive contains a design-system Markdown document and 36 HTML references (12 page families at desktop, tablet, mobile). It does not include the component sticker sheets named in the design document or screenshots.

## Integration
- Preserve the existing static renderer, content JSON, exact titles, descriptions, canonical URLs, structured data, contact API, analytics consent and RSS behavior. The reference HTML is illustrative and is not copied verbatim. No simulated achievements, mock project images, external CDN scripts or Google Fonts network requests are introduced.
- Apply the reference forest-green / warm-stone light and dark tokens, Jost headings, Instrument Sans body and Spline Sans Mono metadata, thin bordered panels, 8/16/24 spacing and rounded cards.
- Desktop >=1280px: 1200px content bound, 7/5 hero, two lead flagship cards and four smaller cards, side-by-side experience and research, service spotlight, article and project detail layouts with supporting panels.
- Tablet 768-1279px: 24px side margins, two-column grids, full-width lead research/article/service cards, stacked or split detail layouts according to available width.
- Mobile <768px: 16px side margins, compact accessible sticky header, native skill disclosure, contained horizontal research/article strips, single-column cards and forms. At short viewport heights header is not sticky.
- Main navigation remains crawlable and accessible when JS is disabled. Theme preference and analytics scripts remain unchanged.
- The About, Projects, Services, Blog, Research, Contact, Resume, Project detail, Article detail, Service detail, Privacy and RSS templates use the same responsive CSS and current production content. Longer content may differ from the reference's illustrative text density.
- The three font files are unmodified variable TrueType distributions from google/fonts/ofl/{jost,instrumentsans,splinesansmono}; each carries its original SIL Open Font License and is published on the same origin with versioned filenames. Browser performance should be measured after deployment; optimized WOFF2 subsets are a possible later refinement.
- Regression tests cover 320, 375, 390, 768, 1024, 1440 and 1920 px, light/dark themes, horizontal overflow, accessible menu and disclosures, local font loading, cards, and existing functionality. Production verification still validates deployment marker, SEO, sitemap, RSS and contact readiness.

## Verification
Run npm test, prepare the existing responsive profile image assets, and npm run test:browser for all three engines. Compare screenshots at desktop/tablet/mobile before declaring pixel-level fidelity. 
