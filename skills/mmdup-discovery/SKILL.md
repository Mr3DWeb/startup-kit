---
name: mmdup-discovery
description: Phase 0. Interview the founder, challenge the idea, produce docs/product.md, and end with a go / no-go decision on the idea.
disable-model-invocation: true
---

# Phase 0 — Discovery

Output: a filled `docs/product.md` and a recorded decision on whether this idea gets built. No code, no design. Talk to the human in their language; write the file in English.

## How to run it

1. Read `STATUS.md`, `docs/legacy-notes.md` if present, and whatever already exists in `docs/product.md`. Do not re-ask what is answered.
2. Interview the human **one question at a time**. Follow the sections of `docs/product.md` in order. For each answer:
   - If it is vague ("everyone", "it's better"), ask for a concrete example or a named person.
   - If it is a guess, record it as an **assumption**.
   - Write the answer to the file before asking the next question.
3. After the Solution section, cut scope: ask which listed features could be removed and still let one real user complete the core loop. Move the rest to "NOT in the MVP".
4. Business model: spawn the `pricing-analyst` agent with `docs/product.md` for a first unit-economics check (cost to serve one user against what they would pay). Write its numbers into the Business model section and mark every estimate as an assumption.
5. Spawn the `product-manager` agent with only `docs/product.md`. It returns a verdict, the weakest points, and the cheapest test for each. Present them and resolve each one: fix the doc, or record it as an accepted risk.

## Go / no-go

This is a decision about the idea, before any design or build money is spent. Present, in the human's language:

- The `product-manager` verdict: **go**, **go with changes** (name them), or **no-go** (name what evidence is missing).
- The single riskiest assumption and the cheapest real-world test for it (a conversation, a manual version, a one-page offer). Ask whether to run that test before building.

The human decides. Record the decision and the reason next to checkpoint 0 in `STATUS.md`:
- **go / go with changes** → tick "0 Discovery", add a Log line, stop.
- **parked** → write "parked" with the reason and what would reopen it; do not tick. No later phase may run on a parked project.

An agent's "no-go" is advice. Never refuse to continue once the human has decided to go; record their reason and proceed.
