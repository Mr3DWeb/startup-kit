---
name: mmdup-gate-seo
description: Phase 4d gate. Audits the public pages for search and sharing (metadata, crawlability, structured data); writes a report and opens issues.
disable-model-invocation: true
---

# Gate — SEO

Scope first: SEO applies to pages a stranger can open without logging in. Screens behind login, and the `/design-lab` prototype, are out of scope and should be marked noindex.

Builders already follow the public-page rules in `docs/engineering.md` while writing those pages. This gate reports what they missed and opens issues. It does not invent the markup, and it does not restyle the page. Tool commands and severity rules live in `catalog/tools.md` (SEO tools section).

1. From `docs/product.md` and the route tree, list the public pages. If there are none (a pure logged-in app with no landing page), say so, record "not applicable" under the checkpoint in `STATUS.md`, and stop.
2. Resolve the URL: staging or local production build from `docs/stack.md`. Never a competitor or a third party.
3. Run tools before opinions (own URL only):
   - **Required when installed:** SEOmator — `seomator audit <url> --format json` (add `--cwv` / `--render` when Chrome is available). Exit `1` after confirmed findings can fail the gate. Exit `2` or missing binary → record "not checked", do not pretend it passed.
   - **Optional companion:** squirrelscan — local `squirrel audit <url> -f json` only. Prefer agent-experience / on-page includes when SEOmator already covered core SEO. Do **not** run `squirrel ci` (cloud). Do **not** fail the gate on duplicates of SEOmator findings.
   - Always: `curl -sL` (or equivalent) of each public page's server HTML for the checklist.
4. Spawn the `seo-auditor` agent in audit mode with: the public route list, the URL, `docs/product.md`, `docs/brand.md`, `docs/marketing/keywords.md` if it exists, the SEOmator JSON (or "not checked"), and squirrelscan JSON if it ran.
5. Write findings to `docs/audits/seo-YYYY-MM-DD.md` with commit hash, date, which tools ran, and which were unavailable.
6. Create issues for `blocker`/`high`. Content gaps (a page that should exist but does not) go to `ready-for-human`. Deduplicate: one issue per problem when both tools reported it.
7. Result: **pass** if no blocker/high remains. A missing SEOmator install is not an automatic fail on the first run — say so and recommend `/mmdup-doctor` — but once the project has used SEOmator, "not checked" on a later gate is `high`. Write the result under the checkpoint and report to the human.

Only the human ticks "4d Gate: SEO". Ranking takes weeks; this gate checks that nothing technical prevents it, not that it has happened.
