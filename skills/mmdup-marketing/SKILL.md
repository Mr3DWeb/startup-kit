---
name: mmdup-marketing
description: Phase 5. Produce the founder's go-to-market playbook (positioning, pricing, messaging, keyword plan, launch plan) in docs/marketing/.
disable-model-invocation: true
---

# Phase 5 — Go-to-market playbook

The founder owns product and marketing. This phase does not run campaigns. It produces a playbook the founder can execute without reinventing positioning each week. It needs only the docs, so it can run while phase 3 is still in progress.

Requires: checkpoints 0 and 1. Read `docs/product.md`, `docs/brand.md`, and the Market section of `docs/stack.md`.

Landing page build is a separate always-available command: `/mmdup-landing`. This phase writes the messaging and outline that landing consumes; it does not build the route.

## Steps

1. **Positioning and plan.** Spawn `marketing-strategist` with those docs. It returns the positioning statement, audience segments, competitor comparison, channel plan, launch plan and the founder brief.
2. **Pricing.** Spawn `pricing-analyst` with `docs/product.md` and the External services table of `docs/stack.md`. It returns the pricing model, tiers, the numbers behind them, and what to test.
3. **Keywords and content.** Spawn `seo-auditor` in keyword mode: the searches the target user makes in the launch language, grouped by intent, mapped to pages that should exist. If a search-data tool is connected, use it; otherwise it works from search suggestions and competitor pages and marks volumes as unknown.
4. **Messaging.** Spawn `copywriter` in define mode for: the one-line pitch, three value propositions, landing page outline, and five announcement angles, in the launch language with English notes.
5. Present each result to the human and resolve disagreements between agents (for example a price the positioning cannot support). The human decides.

## Write the package to `docs/marketing/`

- `positioning.md` — who it is for, the alternative, why this wins, proof points.
- `pricing.md` — model, tiers, unit economics, assumptions, what to test first.
- `messaging.md` — pitch, value propositions, tone rules, landing outline, announcement angles.
- `keywords.md` — search intents, target pages, content gaps.
- `launch-plan.md` — pre-launch, launch week, first 30 days: channel, action, measure (founder executes every row).
- `brief.md` — one page for the founder: what the product is, what to say and not promise, assets ready, first actions this week, how to judge week one.

Every number that is an estimate is marked as an assumption. No invented testimonials, user counts or guarantees.

## Checkpoint

Summarise the package in the human's language. On approval, tick "5 Go-to-market" in `STATUS.md` and add a Log line. Then stop. Suggest `/mmdup-landing` when a public landing route is still missing.
