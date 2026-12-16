---
name: mmdup-next
description: Read STATUS.md and say which phase the project is in, what blocks the checkpoint, and which mmdup command to run next.
disable-model-invocation: true
---

# What is next

1. Read `STATUS.md` only. If it does not exist, say: run `/mmdup-setup`.
2. Find the first unticked checkpoint. That is the current phase.
3. Reply in the human's language, in at most 8 lines:
   - Current phase and what "done" means for it.
   - Open decisions listed in `STATUS.md`.
   - The single command to run now, and where it runs best.

| Phase | Command | Runs best |
|---|---|---|
| 0 Discovery | `/mmdup-discovery` | web or local |
| 1 Identity | `/mmdup-identity` | local (needs a browser preview) |
| 2 Spec | `/mmdup-spec` | web or local |
| 3 Build | `/mmdup-build` | local |
| 4a–4d Gates | `/mmdup-gate-security`, `/mmdup-gate-quality`, `/mmdup-gate-performance`, `/mmdup-gate-seo` | local |
| 5 Go-to-market | `/mmdup-marketing` | web or local; can run while phase 3 is in progress |
| 6 Launch | `/mmdup-launch` | local |
| 7 Operate | `/mmdup-operate` | web or local, weekly |

Other commands: `/mmdup-health` (codebase health check, after each milestone), `/mmdup-web` (prepare a Claude Code cloud session and report), `/mmdup-doctor` (check tools), `/mmdup-update` (refresh mmdup, Matt Pocock skills and tools), `/mmdup-brief` (human product brief).

If the human says a checkpoint is approved, tick it with today's date, add a Log line, and update "Current phase". Never tick a box on your own judgment.
