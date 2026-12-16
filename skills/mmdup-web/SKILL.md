---
name: mmdup-web
description: Prepare a Claude Code web (cloud) session for this project - check the environment, install what is needed, read project state - and give a report of where things stand.
disable-model-invocation: true
---

# Prepare a web session

A cloud session starts from a fresh clone on a Linux machine. It has no memory of earlier sessions and none of the tools installed on the human's computer. This skill makes the session ready for any mmdup phase and tells the human where the project stands.

## 1. Check the environment (report facts, do not guess)

- Git: current branch, whether it is up to date with the default branch, uncommitted changes.
- mmdup files: `.claude/mmdup.json` (print the version), `.claude/skills/mmdup-*`, `.claude/agents/`. If missing, say that `sync` must be run locally and committed first, and stop.
- Matt Pocock skills present in `.claude/skills/` (needed from phase 2 on).
- Tooling: Node and pnpm versions against `package.json` engines; whether `gh` is authenticated or a GitHub tool is available for issues.
- Never print the contents of `.env*` files. A cloud session normally has no `.env`; list which variables from `.env.example` are missing.

## 2. Prepare (only what the coming work needs)

- If the session will run code: install dependencies with the lockfile (`pnpm install --frozen-lockfile`) and run typecheck and the unit tests once. Report pass/fail counts. If tests need a database or a secret that is not available here, say exactly which, and that phases 3 and 4 should run locally.
- If the session is for a talking phase (discovery, spec, go-to-market, operate): skip installation.

## 3. Commit as the project owner

Work done here should be credited to the human on GitHub, not to a bot identity.

1. Show the current identity: `git config user.name` and `git config user.email`.
2. Find the owner's identity: the author name and email of the most recent commit on the default branch that was not made from an Anthropic or other bot address (`git log origin/HEAD --format='%an <%ae>'`).
3. If they differ, set the owner's identity for this repository only: `git config user.name "<name>"` and `git config user.email "<email>"`. Never use `--global`, never change the identity to anything other than the owner's own.
4. Keep the `Co-Authored-By` line Claude Code adds to commit messages; it records that an agent helped and does not change who the author is.
5. After the first commit, check it: `git log -1 --format='%an <%ae>'`. Report the result. If commits cannot be made under the owner's identity here, or GitHub shows them as unverified and the human minds, say so and tell them the fallback: merge this branch's pull request with "Squash and merge", which produces one commit on the default branch authored by them.

## 4. Report where the project stands

Read `STATUS.md` and report in the human's language, briefly:

- Project, current phase, checkpoints ticked.
- Open decisions.
- The last three Log lines.
- Open issues by label (`ready-for-agent`, `ready-for-human`, `needs-eyes`), if the tracker is reachable.
- Latest gate results from `docs/audits/`, one line each.
- What this session can do here, what must be done locally, and the suggested next command.

## 5. Working rules for the rest of the session

- Work on a branch, never directly on the default branch. Name it `mmdup/<phase>-<date>`.
- Commit docs as they are approved, with clear messages. At the end, push the branch, open a pull request, and tell the human the branch name and that they must merge it (squash merge is the default) and pull before continuing locally.
- Add a Log line to `STATUS.md` marked "web".
- Do not run `/mmdup-update` here; it needs the human's machine.
