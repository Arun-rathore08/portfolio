# Performance audit coordination — 2026-12-12

## Evidence
- Main at review: 9545d4297761a6e313cc27bb059320557e0b504d; prior performance workflow 48934973166 (812513d) failed with "Deployment changed during performance run". Fourteen samples completed, zero measurement errors. Newer content/service deployment superseded the measured homepage release. The previous workflow path filter did not include all release-producing changes, so cancellation did not run for the next content-only push.
- Homepage mobile: sample 1 performance 89, TBT 443 ms, LCP 1099 ms, CLS 0; sample 2 performance 100, TBT 0 ms, LCP 919 ms; sample 3 performance 100, TBT 0 ms, LCP 923 ms. All other sampled route/device scores were 100 for performance, SEO and accessibility. This is an investigation flag, not proof of a persistent frontend regression or real-user Core Web Vitals.

## Correction
- Run the existing baseline workflow on every main push. Existing same-group cancel-in-progress cancels a superseded baseline rather than leaving it running against a moving release. The existing exact release-SHA checks, Lighthouse version, measurement count, review thresholds and reporting remain unchanged. No claim that cancelled results pass. Full sitemap audit remains deliberately bounded to its existing triggers plus changes to the shared measurement script; this workflow-file change initiates a fresh six-shard audit on merge.
- Do not rerun the obsolete 812513d measurement against a newer live deployment. Verify the new main release and both performance workflows. Do not publish unrelated changes while the full audit measures its fixed release. If another release supersedes it, discard mixed-release results and run the full workflow for the actual live main commit.
- If the mobile TBT warning recurs, inspect trace/long-task details before changing rendering or consent code; retain all samples. Real-user CWV still requires separate data.
