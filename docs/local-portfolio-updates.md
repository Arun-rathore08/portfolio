# Local portfolio updates

The notification center is an in-site disclosure, not browser push. It shows up to 12 most recent published articles and 12 most recent dated project/case study/research records. Article publication dates and explicit project modified dates drive keys; repository creation and deployment dates do not. Research and case study labels use the curated research groups. Project updates refer to a published case study record, not a claim of a new product release. Same-day edits to an already-read record do not trigger a duplicate alert.

On a browser's first visit, current entries establish the read baseline. Returning visitors see unread entries within the recent list until they open an item or choose Mark all as read. Up to 200 read keys are retained in first-party local storage; no account, service worker, browser notification permission, analytics event, or network request is required. Storage failure falls back to a recent-updates list without an unread claim. Separate browsers/devices do not share state. The site must be opened for the feature to work. RSS remains available for readers wanting subscriptions.

Test with browser regression across widths, themes, keyboard interactions, open disclosure accessibility, first/returning visitor and persistence. No push or subscriber data is collected.
