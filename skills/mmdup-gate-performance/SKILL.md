---
name: mmdup-gate-performance
description: Phase 4c gate. Measures load speed, bundle size and server response on a production build; writes a report and opens issues.
disable-model-invocation: true
---

# Gate — Performance

Measure first. A finding without a number is an opinion. Tool commands and budgets live in `catalog/tools.md` (Performance section).

SEOmator / squirrelscan performance hints are out of scope here — they do not fail this gate.

1. Read `docs/stack.md`. Prefer the staging URL; otherwise make a production build and serve it locally (`pnpm build` then `pnpm start`). Never measure the dev server.
2. Run measurement tools on the project's own URL only:
   - **Preferred:** Lighthouse CI (`@lhci/cli`) with assertions matching the budgets below on the key screens.
   - **Fallback:** `npx lighthouse <url> --preset=perf --form-factor=mobile --output=json` twice per key screen; report the median. Chrome DevTools MCP only if both of the above are unavailable.
   - Bundle: build stats or `@next/bundle-analyzer`.
   - Server: time the core action enough times to report median and worst (k6 when installed).
3. Spawn the `performance-auditor` agent with the URL or local address, the list of key screens (core loop from `docs/product.md`), `docs/stack.md`, and the raw measurement outputs.
4. Write its findings to `docs/audits/performance-YYYY-MM-DD.md` with commit hash, date, where it was measured (local or staging), the device/network profile used, and which tool produced the numbers.
5. Budgets (mobile profile, key screens). Over budget = `high`:
   - LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1
   - First-load JavaScript for a normal page ≤ 200 kB gzipped (3D/WebGL pages: state the number and justify it)
   - Server response for the core action: p95 ≤ 800 ms excluding third-party AI calls; AI calls must stream or show progress within 1 s
6. Create issues for `blocker`/`high`, each with the measured number and the target.
7. Result: **pass** if no key screen is over budget. Write it under the checkpoint in `STATUS.md` and report to the human with the before-numbers so a re-run can show the difference.

Only the human ticks "4c Gate: performance".
