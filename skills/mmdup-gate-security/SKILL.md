---
name: mmdup-gate-security
description: Phase 4a gate. Independent security audit of the app; writes a report and opens issues. Does not fix anything.
disable-model-invocation: true
---

# Gate — Security

The auditor finds; builders fix; the human approves. Keep those three separate.

1. Read `STATUS.md` and `docs/stack.md`. If "3 Build" is not ticked, say so and ask whether to run anyway.
2. Spawn the `security-auditor` agent. Give it: the repo path, `docs/stack.md`, and the staging URL if one exists. Do not summarise the code for it; it must look for itself.
3. Write its findings verbatim to `docs/audits/security-YYYY-MM-DD.md`, with a header: commit hash, date, scope, what was NOT checked.
4. For every `blocker` and `high` finding create an issue (title, evidence, suggested fix, label `ready-for-agent`; use `ready-for-human` when the fix needs a secret, a provider dashboard or a product decision). List `medium`/`low` in the report only.
5. Result: **pass** if there are no open blocker/high findings, otherwise **fail**. Write the result and the report path under the checkpoint in `STATUS.md`.
6. Tell the human, in their language: result, the three most important findings in plain words, and what to run next (`/mmdup-build` to fix, then this gate again).

Only the human ticks "4a Gate: security". A re-run after fixes must confirm each earlier blocker/high is actually closed, not just that the issue was closed.
