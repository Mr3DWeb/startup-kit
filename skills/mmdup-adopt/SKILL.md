---
name: mmdup-adopt
description: Entry phase for a product that already has code. Inventory the repo, draft missing docs, decide look and codebase path, propose earned checkpoints. Run once after setup when the project is not greenfield.
disable-model-invocation: true
---

# Adopt — enter an existing product

Requires: `/mmdup-setup` already run (project files exist). This phase is for repos that already have product code. It does **not** replace discovery, identity, spec, or build. It decides where this repo enters them.

Talk to the human in their language; write every project file in English.

If there is no meaningful product code (empty app shell only, or the human says greenfield), stop and say: run `/mmdup-discovery` instead. Do not invent an adopt story for a blank idea.

## 0. Preconditions

1. Read `STATUS.md` and the Legacy section. If Adopt is already ticked, say so and stop — point at `/mmdup-next`.
2. Confirm product source exists (for example `app/`, `src/`, `pages/`, packages with real features). A repo that only has docs and mmdup files is not adopt.
3. Never read, quote, or move secrets (`.env*`, credential files).

## 1. Inventory (one subagent, once)

Spawn one Explore (or equivalent read-only) subagent so the inventory does not flood this session. Brief:

> Read this repo's product source and existing docs. Do not judge taste or code quality. Do not edit files. Report under 800 words:
> (a) what the product appears to be, in one short paragraph;
> (b) screens / routes that clearly exist;
> (c) business rules, prompts, schemas, and edge cases encoded in the code worth keeping;
> (d) for each of `docs/product.md`, `docs/brand.md`, `docs/stack.md`, `docs/engineering.md`: missing, thin, or usable — with one evidence line each;
> (e) stack signals (framework, DB, deploy) visible in the repo.

Write the report to `docs/adopt-inventory.md`. If `docs/legacy-notes.md` already exists from setup, do not duplicate it; reference it and only add what the inventory still needs.

## 2. Draft missing docs from evidence

From the inventory and the code — not from imagination:

1. Fill or thicken thin sections of `docs/product.md`, `docs/brand.md`, `docs/stack.md`, and `docs/engineering.md` using only what the files and code support. Mark guesses as **assumptions**.
2. Ask the human **one question at a time**, only what the files and the code cannot answer (who pays, launch market, non-negotiable constraints, who owns marketing, etc.). Write each answer before the next question.
3. Do not start a full discovery interview. Do not re-ask what the code already answered.

## 3. Look decision

Show the human the current UI: running local preview if practical, otherwise screenshots or named routes from the inventory.

They choose one:

| Choice | What happens next |
|---|---|
| **Keep this look** | Record under Open decisions / Log. Identity checkpoint may be proposed as earned if `docs/brand.md` and real screens are enough. |
| **Redesign** | Record the choice. After adopt finishes, `/mmdup-next` should lead to `/mmdup-identity` (new prototype). Do not tick Identity here. |

Do not redesign inside this skill.

## 4. Codebase decision

They choose one:

| Choice | What happens |
|---|---|
| **Continue on this code** | Record in Legacy: `keep`. Later phases work on this tree. |
| **Rebuild** | First capture or refresh `docs/legacy-notes.md` (rules, prompts, schemas, abandoned attempts — exact quotes for prompts/schemas). Nothing is deleted until the human says the digest is enough. Record Legacy: `mine for logic`. After adopt, build starts from a walking skeleton like a new codebase; discovery/identity/spec still follow whatever checkpoints were earned. |

Never delete source yourself.

## 5. Propose earned checkpoints

Using evidence only (files, routes, tests, audits, issues), propose which lifecycle checkpoints in `STATUS.md` are already earned. For each proposal: checkpoint name, evidence path or fact, and confidence (high / medium).

Rules:

- An agent **never** ticks a checkpoint. Present the list; the human ticks (or rejects) each one.
- Do not propose Launch or Operate as earned unless production evidence clearly exists.
- If product truth is still fuzzy, leave Discovery unticked and let `/mmdup-discovery` run — but skip questions the inventory already answered (discovery skill already says not to re-ask).
- If they chose Redesign, do not propose Identity as earned.
- If they chose Rebuild, do not propose Build or gates as earned on the old tree.

Add an **Adopt** checkpoint line in `STATUS.md` if missing:

```md
- [ ] Adopt — inventory + look/codebase choices recorded (skip if greenfield)
```

On human approval of the adopt outcomes (inventory accepted, look + codebase choices recorded, earned-checkpoint list reviewed), tick Adopt with today's date and add a Log line. Then stop.

## 6. Hand-off

Print, in the human's language, ≤8 lines:

- Look choice and codebase choice
- Which checkpoints they ticked (if any) and which stay open
- The single next command: `/mmdup-next` (it will name the first open phase)

Do not start discovery, identity, spec, or build inside this skill.
