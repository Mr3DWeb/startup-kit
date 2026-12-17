---
name: mmdup-operate
description: Phase 7. Weekly operating review after launch - metrics, user feedback, reliability and cost - ending in a small set of decisions and issues.
disable-model-invocation: true
---

# Phase 7 — Operate (weekly review)

A live product is run by a loop, not by a backlog: look at what happened, decide a few things, do them, look again. Run this once a week per live product. It should take one session.

Read `STATUS.md`, `docs/product.md` (riskiest assumptions, what "working" means), `docs/ops/metrics.md`, and the previous review in `docs/ops/`. If `docs/ops/metrics.md` does not exist, create it first with the human: the three or four numbers that define activation, retention, revenue and cost for this product, and where each is read from.

## 1. Collect (ask the human for what you cannot reach)

- **Usage:** the numbers in `docs/ops/metrics.md` for this week and last week. Use connected analytics or database access if available; otherwise ask the human to paste them. Never estimate a number you were not given.
- **Feedback:** support messages, reviews, social comments, things users said. Raw text is better than a summary.
- **Reliability:** error reports, downtime, slow endpoints since the last review.
- **Cost:** hosting, AI, SMS spend against the estimate in `docs/marketing/pricing.md`.
- **Work:** issues closed and opened since the last review.

## 2. Analyse

- Spawn `data-analyst` with the numbers and `docs/ops/metrics.md`. It reports what changed, what is noise, and where users drop out of the core loop.
- Spawn `support-triage` with the raw feedback. It groups it, counts it, separates bugs from requests from confusion, and drafts issues.

## 3. Decide (with the human)

Present, in their language: the three facts that matter most this week, then at most three proposed actions, each tied to a number it should move. Typical actions: fix a drop-off, remove friction a group of users reported, cut a cost, test a riskiest assumption, change a channel or message in the go-to-market playbook.

- Create issues for accepted actions (bugs get reproduction steps; label as usual).
- Update `docs/product.md` → Evidence with what real users did or said, dated. If evidence contradicts an assumption, change the doc.
- If a number has stayed under the "keep going" line set at launch for the agreed period, say so plainly and put "continue, change direction, or stop" in front of the human. That decision is theirs.

## 4. Record

Write `docs/ops/review-YYYY-MM-DD.md`: numbers, findings, decisions, owners. Add a Log line to `STATUS.md`. On the first completed review, the human may tick "7 Operate".

Run `/mmdup-health` once a month. Rerun a gate (`/mmdup-gate-security`, `-quality`, `-performance`, `-seo`) after any large change, and at least once a quarter.
