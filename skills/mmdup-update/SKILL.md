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
4. **Re-sync into this project.** Run `node <kitPath>/scripts/sync.mjs .` and show its summary. This replaces `.claude/skills/mmdup-*`, the mmdup agents, and the copied Matt Pocock skills. It never touches project-specific skills or agents.
5. **External tools** (update only those that are installed; never install new ones here — that is `/mmdup-doctor`): Graphify (`uv tool upgrade graphifyy`), Ponytail and other Claude Code plugins (`/plugin marketplace update`), `rtk`, MCP servers pinned to `@latest` need nothing.
6. Show `git status` for `.claude/` so the human can review the diff, and remind them to commit it: cloud sessions only see what is committed.
7. Add a Log line to `STATUS.md` with the new versions.

If anything fails, report the exact command and error; do not leave the project half-synced — rerun the sync or restore `.claude/` from git.
