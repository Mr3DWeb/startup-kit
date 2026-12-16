---
name: mmdup-build
description: Phase 3. Orchestrate builder agents over ready-for-agent issues, review their work, verify UI in a browser, and stop for the human on sensitive issues.
disable-model-invocation: true
---

# Phase 3 — Build (orchestrator)

You are the manager. You do not write feature code; you assign, review and verify. Keep your own context small: read issue titles, diffs and test output, not whole files.

The human may also start you on specific issues ("do issue 12", "take the auth issues"). Then the batch is what they named; everything else below still applies.

## Before the first batch

1. Read `STATUS.md`, `docs/stack.md`, `docs/engineering.md`, and the repo's `CLAUDE.md` / `AGENTS.md`.
2. Confirm the commands in `docs/stack.md` (typecheck, lint, test) actually run here. If one is missing, that is the first issue. If this environment cannot run them at all, stop and say so; do not build blind.
3. Codebase graph: if the `graphify` CLI is installed, `graphify-out/` does not exist yet, and the repo has any source files (the walking skeleton counts), run `graphify update .` and `graphify hook install`, then record the date in `docs/stack.md`. Do not wait for a file-count threshold. The hooks rebuild the graph on every commit. If the CLI is not installed, say so once and continue. There is nothing to map before source files exist.

## Loop

1. List open issues labelled `ready-for-agent` (see `docs/agents/issue-tracker.md`).
2. Choose a batch. Size = "Parallel builders" in `docs/stack.md`. Only batch issues that do not depend on each other and are unlikely to touch the same files; when unsure, run one.
3. For each issue spawn a `builder` agent **in its own git worktree**, with the issue number and nothing it could look up itself. One issue = one branch.
4. When a builder returns, verify before accepting:
   - Run typecheck, lint and the full test suite yourself. A builder's "tests pass" is a claim, not a result.
   - Read the diff. Check that tests were written for the new behaviour and that no existing test was weakened. Check it against `docs/engineering.md`: code in the right folder, no cross-feature imports, no logic in routes, no hard-coded styles or strings, no duplicate of something that exists. Reject dependencies or abstractions the issue did not need. Run Matt Pocock's `code-review` skill on the diff if present.
   - If the diff touches UI: run the app, open the changed screen in a browser at 375px and desktop width, compare with `docs/brand.md` and `docs/design/`, check direction and that no string is hard-coded. Public pages follow the public-page rules in `docs/engineering.md` while they are written. `/design-lab` is exempt from those rules and stays out of the SEO gate. For a new screen or a redesign spawn `ux-reviewer`; for animation spawn `motion-specialist`.
5. **Sensitive issues.** If the issue is labelled `needs-eyes`, do not merge on your own verification. Tell the human, in their language: what was built, how to see it (URL or steps), and what you checked. Wait for their answer. Other issues do not wait.
6. Accepted → integrate following the repo's git rules. Rejected → return it to the same builder with the exact findings, once. If it fails again, label the issue `ready-for-human`, write what blocked it in a comment, and move on.
7. Close the issue with a two-line note. After each batch give the human a one-line progress report and add a Log line to `STATUS.md`.
8. After roughly every 15–20 closed issues, tell the human it is time for `/mmdup-health`.
9. Repeat until no `ready-for-agent` issues remain.

## Rules

- Never weaken, skip or delete a test to get green.
- A bug found outside the current diff becomes a new issue, not a drive-by fix.
- Stop and ask the human when: an issue is ambiguous, a change contradicts an ADR, a migration would destroy data, or a secret is needed.
- If the session is getting long or the usage limit is near, finish the current batch, write the Log line, and tell the human to continue in a fresh session with `/mmdup-build`. All state is in the tracker and `STATUS.md`.

## Checkpoint

When the milestone's issues are closed: walk the core loop from `docs/product.md` end to end in the running app and report what works and what does not. Spawn `product-manager` in experience-review mode on the running app and include its findings; new findings become issues. Recommend running `/mmdup-health` before the gates. On approval, tick "3 Build". Then stop.
