---
name: mmdup-gate-seo
description: Phase 4d gate. Audits the public pages for search and sharing (metadata, crawlability, structured data); writes a report and opens issues.
disable-model-invocation: true
---

# Gate — SEO

Scope first: SEO applies to pages a stranger can open without logging in. Screens behind login, and the `/design-lab` prototype, are out of scope and should be marked noindex.

Builders already follow the public-page rules in `docs/engineering.md` while writing those pages. This gate reports what they missed and opens issues. It does not invent the markup, and it does not restyle the page.

1. From `docs/product.md` and the route tree, list the public pages. If there are none (a pure logged-in app with no landing page), say so, record "not applicable" under the checkpoint in `STATUS.md`, and stop.
2. Spawn the `seo-auditor` agent in audit mode with `docs/marketing/keywords.md` if it exists, and the list of public routes, the URL (staging or a local production build), `docs/product.md` and `docs/brand.md`.
3. Write its findings to `docs/audits/seo-YYYY-MM-DD.md` with commit hash and date.
4. Create issues for `blocker`/`high`. Content gaps (a page that should exist but does not) go to `ready-for-human`.
5. Result: **pass** if no blocker/high remains. Write it under the checkpoint and report to the human.

Only the human ticks "4d Gate: SEO". Ranking takes weeks; this gate checks that nothing technical prevents it, not that it has happened.
