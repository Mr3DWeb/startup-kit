---
name: mmdup-gate-quality
description: Phase 4b gate. Checks the automated test suite and runs a hands-on QA pass in a real browser; writes a report and opens issues.
disable-model-invocation: true
---

# Gate — Quality (tests + QA)

Two halves. Both must pass.

## A. Automated

1. Run typecheck, lint, unit tests and e2e tests using the commands in `docs/stack.md`. Record exact pass/fail counts.
2. Map the core loop and each MVP feature in `docs/product.md` to the tests that prove it. A feature with no test proving its main path is a `high` finding. Do not chase a coverage percentage.
3. Check CI: does the same suite run on every push? If not, `high`.

## B. Hands-on

1. Start the app (or use the staging URL in `docs/stack.md`).
2. Spawn the `qa-tester` agent with: the URL, `docs/product.md`, and test credentials if the human provided them. It uses the product like a first-time user and reports what broke.

## Report

1. Write both halves to `docs/audits/quality-YYYY-MM-DD.md` with commit hash and date.
2. Create issues for `blocker` and `high` findings. Each bug issue must contain exact reproduction steps; a builder will first turn those steps into a failing test.
3. Result: **pass** if the suite is green, CI runs it, and no blocker/high remains. Write the result under the checkpoint in `STATUS.md`.
4. Tell the human the result and the top three problems in plain words.

Only the human ticks "4b Gate: quality".
