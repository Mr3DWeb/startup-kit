---
name: mmdup-update
description: Update everything the pipeline depends on - mmdup itself, the Matt Pocock skills, and external tools - then re-sync them into this project. Local machine only.
disable-model-invocation: true
---

# Update

Runs on the human's own machine (it needs the mmdup source folder and global installs). In a cloud session, say so and stop.

1. Read `.claude/mmdup.json` for `kitPath` and the current version. If the path does not exist on this machine, ask the human where the mmdup folder is.
2. **mmdup source.** In `kitPath`: if it is a git repo with a remote, show incoming changes (`git fetch` then `git log HEAD..@{u} --oneline`) and pull only if the working tree is clean. Report the old and new version from its `.claude-plugin/plugin.json`.
3. **Matt Pocock skills.** Run `npx skills update` (global install). Report which skills changed. If a skill used by mmdup was renamed or removed (see the list in `kitPath/scripts/matt-skills.json`), tell the human; the phase skills refer to those names.
4. **Re-sync into this project.** Prefer `node <kitPath>/scripts/sync.mjs .` when `kitPath` exists on this machine; otherwise `npx --yes github:Mr3DWeb/startup-kit`. Show the summary. This replaces `mmdup-*` skills and the managed agents/Matt skills under both `.claude/` and `.agents/` (copied, not symlinked). It never touches project-specific skills or agents.
5. **External tools** (update only those that are installed; never install new ones here — that is `/mmdup-doctor`): Graphify (`uv tool upgrade graphifyy`), SEOmator (`npm install -g @seomator/seo-audit@latest`), Lighthouse CI (`npm install -g @lhci/cli@latest`), squirrelscan (`npm install -g squirrelscan@latest`), `rtk`, host plugins/MCP if present. Skip anything not installed.
6. Show `git status` for `.claude/`, `.agents/`, `AGENTS.md`, and `CLAUDE.md` so the human can review the diff, and remind them to commit: every host only sees what is in the repo.
7. Add a Log line to `STATUS.md` with the new versions.

If anything fails, report the exact command and error; do not leave the project half-synced — rerun the sync or restore `.claude/` / `.agents/` from git.
