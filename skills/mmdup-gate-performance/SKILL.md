---
name: mmdup-gate-performance
description: Phase 4c gate. Measures load speed, bundle size and server response on a production build; writes a report and opens issues.
disable-model-invocation: true
---

# Gate — Performance

Measure first. A finding without a number is an opinion.

1. Read `docs/stack.md`. Prefer the staging URL; otherwise make a production build and serve it locally (`pnpm build` then `pnpm start`). Never measure the dev server.
2. Spawn the `performance-auditor` agent with the URL or local address, the list of key screens (core loop from `docs/product.md`), and `docs/stack.md`.
3. Write its findings to `docs/audits/performance-YYYY-MM-DD.md` with commit hash, date, where it was measured (local or staging), and the device/network profile used.
4. Budgets (mobile profile, key screens). Over budget = `high`:
   - LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1
   - First-load JavaScript for a normal page ≤ 200 kB gzipped (3D/WebGL pages: state the number and justify it)
   - Server response for the core action: p95 ≤ 800 ms excluding third-party AI calls; AI calls must stream or show progress within 1 s
5. Create issues for `blocker`/`high`, each with the measured number and the target.
6. Result: **pass** if no key screen is over budget. Write it under the checkpoint in `STATUS.md` and report to the human with the before-numbers so a re-run can show the difference.

Only the human ticks "4c Gate: performance".
