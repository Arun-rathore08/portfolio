# Project SEO research register — Phase 2 batch 4

Date: 2026-12-11 IST. Scope: portfolio case-study content, metadata and related reading. Existing names, URLs, stacks, status fields and immutable source evidence retained. No client website or private repository links added to project pages. The Portfolio Analytics Intelligence service status succeeded (v2.0.0). Bing keyword research was available. Google Ads planning remains disabled; owner-use approval and live Ads access are not verified. No Ads requests were made.

## Polygon Quote Research
Route: /projects/polygon-quote-research/
Primary: Polygon DEX price comparison Python Rust.
Secondary: Polygon DEX quote comparison; read-only DEX quotes; Python swap quote research; Rust quote evaluation; token decimal normalization; SQLite quote observations; simulated price differences.
Intent: read-only engineering research, not trading signals or an investment service.
Search-result comparison: dexquote (https://github.com/KaiserSnipes/dexquote), Rust package documentation (https://docs.rs/crate/dexquote-core/latest), and Polygon DEX trade data reference (https://docs.bitquery.io/docs/blockchain/Matic/matic-dextrades/). Existing tools already compare DEX quotes. Distinguish source-level Python/Rust implementations and unit/assumption limitations. No superiority or profit claims.
Source review: Python pricing.py at 3dbdac46e3ab79c43d2567d4d55a396e91a39c12; Rust src/arbitrage.rs at 1682f2558eaefbddc5767181a4a7d9333382dce4. Reviewed metadata and router wrapper, integer quote comparison, conversion to floating point, and denomination-dependent cost assumption. No blockchain queries, transactions or live execution performed.
Heading plan: read-only retrieval; quoted versus simulated outcomes; token units and observations; Python/Rust comparison; proposed validation.

## Virtual Signature
Route: /projects/virtual-signature/
Primary: OpenCV MediaPipe virtual signature.
Secondary: hand tracking air canvas; Python virtual signature; gesture-based drawing; OpenCV signature image processing; Streamlit signature canvas; PDF signature image placement; visual versus digital signature.
Intent: computer vision drawing experiment, not a legal electronic-signature service.
Search-result comparison: https://github.com/saliankishan/Air-Canvas ; https://github.com/furkanertal/air-canvas ; https://github.com/NahomAbera/e-Signature ; https://github.com/liowjiaxin/handwritten-sign-to-pdf . Existing implementations cover air drawing and signature image placement. Emphasize the actual drawing and overlay pipeline and its boundaries.
Source review: Signature.py at 14f347c08745b7bd92954b903fd49d770ab0cb49. One-hand webcam tracking, distance and fist conditions, color-specific stroke sequences, grayscale threshold/contour processing, fixed-size overlay on every page, fixed local filenames. Note potential incorrect crop, aspect distortion, overlap and concurrent session concerns. No camera or private document used and no actual export tested.
Headings: air canvas; stroke/image pipeline; PDF placement; visual versus digital signature; acceptance.

## Hand Gesture Control
Route: /projects/hand-gesture-control/
Primary: hand gesture recognition using OpenCV and MediaPipe.
Secondary: hand gesture recognition; Python virtual mouse; webcam gesture control; MediaPipe hand tracking; PyAutoGUI mouse control; gesture scrolling; gesture-controlled volume and brightness; gesture transition testing.
Intent: desktop interaction prototype, not a validated assistive device.
Search-result comparison: https://github.com/Prazeen7/gesture-control ; https://github.com/soodujjwal/Hand_Control_Gesture ; https://github.com/Tanaybobbili/Virtual-Mouse-Using-Hand-Gestures . Existing virtual mouse projects cover related actions. Distinguish actual left/right-hand dispatch, device-specific limitations and repeated-activation concerns.
Source review: gesture.py at 047222f4427621ccb62272276d1ed92292477ca8. Reviewed two-hand tracking, coordinate mapping and clipping, distance-based click branches, movement-based scrolling, volume/brightness mode and Linux-specific mute. A held pose can repeat clicks; one-shot recognition and reset logic are proposed improvements, not implemented claims. No webcam or OS-control execution performed. No latency or accuracy claims.
Headings: hand tracking; virtual mouse and device control; repeated actions; gesture transitions; acceptance.

## Bing keyword evidence (observed 2026-12-11)
Market calls used US/en-US, IN/en-IN, GB/en-GB, CA/en-CA, AU/en-AU. All 30 query-market combinations returned successful responses. The initial US broad hand-gesture query was repeated using its cached result; do not count it twice.

Narrow queries (five markets each):
- Polygon DEX price comparison (shorter variant of the full project target): no returned rows in US, IN, GB, CA or AU.
- OpenCV MediaPipe virtual signature: no returned rows in all five markets.
- hand gesture recognition using OpenCV and MediaPipe: no returned rows in all five markets.

Broader proxies (five markets each):
- dex price comparison: no returned rows in all five markets.
- air canvas: no returned rows in all five markets.
- hand gesture recognition: US 10 impressions across four returned dated rows (2026-06-13:1; 2026-06-27:5; 2026-08-01:2; 2026-08-29:2); IN 1 impression (2026-08-01); GB 5 impressions (2026-08-29); CA and AU no rows. BroadImpressions matched Impressions on every returned row.

These sums describe only the returned historical Bing rows, not current monthly search volume, Google demand, or traffic to this portfolio. No rows means unavailable observations rather than measured zero. Broader query evidence must not be assigned to the full long-tail phrase. Exact monthly volume, trend, advertising competition and organic difficulty remain unverified. Search-result relevance and source accuracy support retaining the current primary targets. No Google Trends integration and no approved Google Ads keyword access.

## Implementation
- Case-study content: d8eb36e7dabf14b15dbac003a16a38482c0a46ba.
- Internal linking: b28186107749978680f9defd14910a935797588d.
- Stored indexing baseline, reconciled against Page Indexing - Arunlabs: Polygon Quote Research and Virtual Signature were unknown to Google on December 11; Hand Gesture Control was submitted and indexed (stored inspection December 9). No new URL inspections or indexing submissions performed.
- No project application changes, no new product runtime tests, and no spreadsheet changes.
- Follow-up: release verification, browser/accessibility checks, keyword tracker reconciliation and fresh page inspections.
