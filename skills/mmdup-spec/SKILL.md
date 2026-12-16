---
name: mmdup-spec
description: Phase 2. Turn product and brand docs into a PRD and a set of independent, labelled issues, using the Matt Pocock skills.
disable-model-invocation: true
---

# Phase 2 — Spec

Requires: checkpoints 0 and 1. Output: `CONTEXT.md`, ADRs, a PRD, and issues in the tracker.

This phase is a thin wrapper. The real work is done by Matt Pocock's skills; use whichever names are present (they have changed between versions).

1. Make sure the repo is configured: `docs/agents/` exists, otherwise ask the human to run `/setup-matt-pocock-skills`.
2. Settle the undecided lines in `docs/stack.md`. One question per line; record each choice as an ADR in `docs/adr/`.
3. Run the grilling skill (`grill-with-docs`) with `docs/product.md`, `docs/brand.md` and `docs/legacy-notes.md` as input. It updates `CONTEXT.md` and writes ADRs as decisions land.
4. Spawn `backend-reviewer` on the resulting data model, API shape and hosting plan before writing the PRD. Cheap to change now, expensive later. It must check the "International-ready" rules in `docs/stack.md`.
5. Spawn `tech-lead` in design mode with the data model and the approved screens. It returns the feature folders, what goes in `lib/` and `ui/`, the walking skeleton, and which rules in `docs/engineering.md` can be enforced by tools. Adjust `docs/engineering.md` to this project where needed (keep it short) and record structural decisions as ADRs.
6. Write the PRD (`to-prd` / `to-spec`).
7. Break it into issues (`to-issues` / `to-tickets`). Requirements for the split:
   - Vertical slices: each issue delivers something a user can see or a test can prove.
   - State which issues can run in parallel and which depend on others.
   - Label each `ready-for-agent` or `ready-for-human`.
   - Add the label `needs-eyes` to every issue the human should look at before it is accepted: anything that changes what users see on a key screen, authentication, payments, data migrations, or deletion of user data. Ask the human to confirm or adjust this list; it is their call which issues are sensitive.
   - The first issue is the walking skeleton from the tech lead: one route, one feature folder, one table, one test, CI green, message catalog and theme tokens wired. It sets the pattern every later issue copies, so it is always `needs-eyes`.
8. Make sure these issues exist: rule enforcement (the lint rules and CI checks from the tech lead's list, filling the "Enforced by tools" table in `docs/engineering.md`), CI (typecheck, lint, unit tests on every push), a deploy path to a staging URL, error reporting, database backups, and removal of the `/design-lab` prototype route.

## Checkpoint

List the issues in dependency order with their labels. On approval, tick "2 Spec" in `STATUS.md` and add a Log line. Then stop.
