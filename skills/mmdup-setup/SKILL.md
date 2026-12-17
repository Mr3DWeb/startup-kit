---
name: mmdup-setup
description: Scaffold the mmdup project files (STATUS.md, docs/product.md, docs/brand.md, docs/stack.md, docs/engineering.md) in the current repo. Run once per project.
disable-model-invocation: true
---

# Set up a project for mmdup

Goal: after this runs, every other mmdup skill finds the same files in the same places. Talk to the human in their language; write every file in English.

## 1. Scaffold

1. Check which of these exist: `AGENTS.md`, `CLAUDE.md`, `CONTEXT.md`, `STATUS.md`, `docs/product.md`, `docs/brand.md`, `docs/stack.md`, `docs/engineering.md`, `docs/audits/`, `docs/marketing/`.
2. For each missing file, copy the template from the `templates/` folder that sits next to this SKILL.md (`${CLAUDE_SKILL_DIR}/templates/`). Never overwrite an existing file; list it and leave it. `AGENTS.md` holds the product instructions; `CLAUDE.md` is only `@AGENTS.md` so Claude Code and other hosts share one source of truth.
3. If `AGENTS.md` is missing but an older full `CLAUDE.md` exists (has the mmdup section, no `@AGENTS.md`), copy that body into `AGENTS.md` and rewrite `CLAUDE.md` to `@AGENTS.md`. If `CLAUDE.md` already points at `@AGENTS.md`, leave both alone.
4. Create `docs/audits/.gitkeep` and `docs/marketing/.gitkeep`.

## 2. Ask the human (one question at a time)

- Project name and one-sentence description → `STATUS.md`, `docs/product.md`. If the name is provisional, add "Product name is provisional" under Open decisions in `STATUS.md`.
- Existing code: yes or no? If yes, finish setup and stop. The next command is `/mmdup-adopt`, the entry phase. It inventories the repo, drafts missing docs, asks only what files and code cannot answer, and the human chooses: keep or redesign the look, and continue on this code or rebuild from a captured digest. Do not start discovery as if the product were blank.
- Market: Iran only for now, international from day one, or Iran first and international later (the default)? → `docs/stack.md`.
- Stack decisions already fixed (hosting, database, AI provider, languages)? → `docs/stack.md`. Leave the rest "undecided".
- Who else works on this (partner, collaborator) and what do they own? Marketing stays with the founder. → `STATUS.md` under "People".
- How many builder agents may run in parallel? (default 2; more burns the usage limit faster) → `docs/stack.md`.

## 3. Legacy digest (only if the answer was "read once, then discard")

The old code is read exactly once, by a subagent, so it never enters this session's context.

1. Spawn one `Explore` agent with this brief: "Read the existing source and docs of this repo. Do not judge code quality. Report only what a rewrite would otherwise have to rediscover: (a) business rules and edge cases encoded in the logic, (b) prompts, schemas and data shapes that took effort to get right, (c) decisions and their reasons found in docs, (d) things that were tried and abandoned, and why. Quote the exact prompt text and schema definitions. Under 600 words otherwise."
2. Write the result to `docs/legacy-notes.md`.
3. Tell the human which paths are now safe to remove and let them decide when. Do not delete anything yourself. Secrets files (`.env*`) are never read, quoted or moved.

## 4. Finish

- If Matt Pocock's skills are present and `docs/agents/` is missing, tell the human to run `/setup-matt-pocock-skills`.
- Add a first line to the Log in `STATUS.md`.
- Print the next step: `/mmdup-adopt` when existing code was yes; otherwise `/mmdup-next`.

Do not start any phase work here.
