---
name: mmdup-health
description: Codebase health check. Audits structure, duplication, dead code, hotspots and test gaps against docs/engineering.md, writes a report and opens refactoring issues. Run after each milestone and periodically.
disable-model-invocation: true
---

# Codebase health

A codebase written by many agents drifts even when every single change was reviewed. This check looks at the whole. It is not a gate: it does not block a launch, it keeps the code cheap to change.

Run it: at the end of phase 3, after every large batch of issues (roughly every 15–20), and once a month on a live product.

1. Read `STATUS.md`, `docs/engineering.md` and the previous health report in `docs/audits/` if there is one.
2. Make sure the picture is current: run typecheck, lint and tests and record the counts. If Graphify is set up, check that `graphify-out/` matches the current commit (rebuild with `graphify update .` if not).
3. Run the project's own checks if they exist (unused code, duplicate detection, dependency audit). Do not install tools here; note what is missing.
4. Spawn the `tech-lead` agent in health mode. Give it the tool output and the previous report. Do not summarise the code for it.
5. Write its report to `docs/audits/health-YYYY-MM-DD.md` with the commit hash.
6. Present to the human, in their language: the health summary, the numbers against last time, and the top three refactors with what each one buys. The human chooses which to do.
7. For the chosen ones create issues labelled `ready-for-agent` (add `needs-eyes` if a refactor touches authentication, payments or data). Each refactor issue states: behaviour must not change, tests stay green, and which rule in `docs/engineering.md` it restores. For larger restructuring use Matt Pocock's `improve-codebase-architecture` skill to plan it.
8. If the tech lead proposed rule changes, show them and edit `docs/engineering.md` only on the human's approval. Prefer turning a repeated finding into a lint rule or CI check over adding prose.
9. Add a Log line to `STATUS.md`.

Refactors go through the normal build loop (`/mmdup-build`). Never mix a refactor and a feature in one issue.
