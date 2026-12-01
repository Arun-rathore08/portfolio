# Contact enquiries: production setup

The contact form posts JSON to the first-party Netlify function /api/contact. That function sends a shared-secret-authenticated request to a dedicated Google Apps Script web app. The spreadsheet is private; no Google credentials, sheet ID, web app URL or secret are bundled in the browser. The form works independently of analytics consent. The frontend is disabled until the API reports that both configuration variables are present; this check does not guarantee the upstream is reachable. Direct email and LinkedIn remain available.

## One-time setup

1. Open https://script.google.com/home/projects/create and create a **separate standalone project**, named Portfolio Contact Enquiries. Do not modify Portfolio Analytics Intelligence.
2. Copy the entire contents of `integrations/contact/Code.gs` into Code.gs. Save. Run `setupContactForm`, approve access and open the private spreadsheet URL printed in Execution log. Re-running setup reuses the spreadsheet and secret.
3. Deploy > New deployment > Web app. Execute as Me. Who has access: Anyone (anonymous access). Deploy and copy the **/exec** URL, not /dev. This is write-only: the handler checks a secret before accessing the sheet. If your account prohibits anonymous web apps, do not weaken the implementation; use a supported alternative.
4. In Apps Script Project Settings > Script Properties, copy CONTACT_SHARED_SECRET. Keep it private.
5. In Netlify project configuration > Environment variables add CONTACT_SCRIPT_URL (the /exec URL) and CONTACT_SHARED_SECRET (same secret). Apply them to production Functions scope (all scopes if scope selection is unavailable). Never put them in Git, frontend code or chat. Redeploy the site after saving variables.
6. Open https://arunrathore.netlify.app/contact/ and submit one clearly labeled test enquiry with your own email. Verify exactly one row in Enquiries. Confirm the success message, then delete the test row. Use the email fallback if the API reports an error.

## Abuse, privacy, limits

The Netlify function limits requests per IP, validates origin, body size, email, field lengths, reason and honeypot. Apps Script revalidates, authenticates, serializes writes with a lock, de-duplicates UUID retries, and caps accepted writes at 100 per UTC day. Treat these as basic safeguards, not a guarantee against sophisticated spam or quota exhaustion. Netlify usage and rate-limiting support depend on the plan. User text is treated as plain text and formula-leading content escaped. No form data in client analytics or logs; no Clarity tag starts on /contact/. No automated replies or mailing-list enrolment. Keep the sheet private; delete obsolete enquiries and restrict editor access. The operator must configure retention and comply with applicable privacy obligations.

## Conversion measurement

The website emits contact_submit only after a confirmed non-duplicate save, and only when optional analytics consent is granted. It contains the existing page context and contact_method=form, not visitor inputs. In GTM, extend the existing GA4 custom event trigger allowlist to include contact_submit, publish, then mark contact_submit as a key event in GA4. Keep form enhanced measurement disabled. The private sheet counts real received enquiries even if analytics is rejected; contact_click remains intent, not a confirmed submission. Do not connect the private contact sheet to public dashboards.
