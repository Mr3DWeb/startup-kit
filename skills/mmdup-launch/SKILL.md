---
name: mmdup-launch
description: Phase 6. Pre-launch checklist. Verifies each item with evidence; does not deploy on its own.
disable-model-invocation: true
---

# Phase 6 — Launch

Requires: all four gates and "5 Go-to-market" ticked, or explicitly waived by the human (record the waiver in `STATUS.md`).

Go through the list. For each item write **verified** (say how you checked), **missing**, or **needs human**. Do not mark anything verified from memory.

## Production readiness
- [ ] Production environment variables are set on the host; none are in the repo or the client bundle.
- [ ] Database migrations run cleanly on an empty database and on a copy of staging.
- [ ] Backups are scheduled, and one restore has actually been tested. Date recorded in `docs/stack.md`.
- [ ] Errors are reported somewhere the human will see them (error tracking or log alerts).
- [ ] Usage analytics exist for the core loop: signed up → did the core action → came back. Event names are listed in `docs/ops/metrics.md` so phase 7 can read them.
- [ ] Domain, SSL and redirects (www/non-www, http→https) work.
- [ ] Rate limits on login, OTP and every paid API call.
- [ ] A rollback path exists and has been tried once.
- [ ] Cost check: estimated monthly cost at 100 and 1,000 users, from `docs/marketing/pricing.md` and the cost drivers in `docs/stack.md`.
- [ ] The `/design-lab` prototype route and any test accounts are gone from production.

## Product readiness
- [ ] A new user can complete the core loop on a phone without help. (Run `qa-tester` once against production.)
- [ ] Empty, loading and error states exist on the key screens.
- [ ] Interface and landing page text reviewed by `copywriter` (review mode); no high findings left.
- [ ] Terms and privacy pages exist if personal data or payments are involved. State plainly that these are drafts a lawyer should review; do not present them as legal advice.
- [ ] A way for users to reach the team, and a named person who reads it.

## Handoff
- [ ] `docs/marketing/brief.md` is current and the marketing owner in `STATUS.md` has it.
- [ ] The first 10 named people from `docs/product.md` and how each will be reached.
- [ ] What will be measured in week one, and the number that would mean "keep going".

## Finish
Write the results to `docs/audits/launch-YYYY-MM-DD.md`. Deployment itself is done by the human or on their explicit instruction. On approval tick "6 Launch", add a Log line, and tell the human that `/mmdup-operate` is the weekly routine from now on.
