# Free request builder test on the email-template guide

Decided 27 November 2026 by Raphael. Status: pushed to `main` on 27 November 2026, which deploys the static site. Partner links are not configured.

## Question

Does `/guides/hotel-upgrade-email-template` earn more per visitor by giving the request away and collecting an email address (later: partner referrals) than by sending visitors to the $7 checkout?

## What changed

- `public/guides/hotel-upgrade-email-template.html`: a free builder above the static examples. It fills the two existing templates from hotel, room, dates, name and request type. It runs in the browser; booking details are not sent to the API. No Gemini call, no new endpoint.
- After a build, the page offers the existing newsletter sign-up (`POST /api/subscribe`, source `guide-email-template`). Sign-up is optional; the email is never withheld. Gating a result on marketing consent was rejected as weak consent.
- The existing $7 call to action stays on the page unchanged, so both paths are measured on the same traffic.
- A partner-links section is in the page but hidden. It appears only when `PARTNERS` in `public/assets/free-template.js` has entries.

## Measures

| Signal | Source |
| --- | --- |
| Page sessions | GA4 page views for the guide |
| Builder use | GA4 events `free_template_built` (parameter `request_variant`), `free_template_copied` |
| Email sign-ups | Admin subscribers list, source `guide-email-template` |
| Paid interest | GA4 event `paid_cta_click`, placement `guide_email_template` |
| Paid revenue | GA4 `purchase` events for sessions that landed on the guide; confirm against Stripe |
| Partner interest | GA4 event `partner_click` (only once links exist) |

Record the 60 days before deployment as the baseline for sessions and purchases from this page. If none can be recovered, say so; do not infer one.

## Reading the result (proposed, to confirm before launch)

- Run 60 days from deployment.
- Fewer than about 200 sessions on the page in that time: inconclusive. The constraint is traffic, not the offer.
- Otherwise compare paid revenue per session with sign-ups per session. A sign-up has no proven value yet, so the free path only "wins" on revenue once partner links earn something measurable.
- Watch for the builder reducing `paid_cta_click` and purchases. That cannibalisation is the cost side of the test.

## Before partner links go live

1. Raphael joins the affiliate programmes himself and supplies the links.
2. Add an affiliate disclosure to `public/privacy.html` or `public/terms.html`. The section already carries a short disclosure line.
3. Add entries to `PARTNERS`, run the checks below, review the rendered section.

## Checks

```sh
node scripts/sync-public.js && node scripts/build-headers.js
node scripts/check-site.js && node scripts/build-headers.js --check && node scripts/sync-public.js --check
cd api && node --test tests/free-template.test.js tests/site.test.js
```

Root `guides/` and `assets/` are generated mirrors of `public/`; edit `public/` only.

## Rollback

Revert the guide page and delete `public/assets/free-template.js` and its test, then run `node scripts/sync-public.js`. Subscribers already collected keep their source label.

## Known limits

- The copy button's success path was not confirmed in a real browser; the preview browser blocks clipboard access and showed the fallback message.
- The unpublished SEO draft in `/Users/raph/stayhustler/.worktrees/audit-fixes` also edits this guide. Merging both will need a manual reconcile of this one file.
- A push to `main` deploys the static site to Hostinger.
