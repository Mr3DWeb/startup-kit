## mmdup

This project follows the mmdup pipeline. State lives in files, not in chat. Any coding agent that can read this repo can continue the work.

- `STATUS.md` — current phase, checkpoints, open decisions, people, log. Read it first in every session.
- `docs/product.md` — who it is for, the problem, positioning, business model.
- `docs/brand.md` — brand voice and visual identity (tokens, type, motion).
- `docs/stack.md` — stack, market, hosting, constraints, commands.
- `docs/engineering.md` — the rules every code change follows (structure, data, interface, code). Read it before writing or reviewing code.
- `CONTEXT.md` — domain language. `docs/adr/` — decisions.
- `docs/audits/` — gate reports. `docs/marketing/` — founder go-to-market playbook. `docs/ops/` — weekly reviews.

Skills and role checklists are synced into both `.claude/` and `.agents/` (same files, copied). Prefer the command for the phase (`/mmdup-…` or the matching skill name) over improvising.

Rules:
- All project files are written in English. User-facing product copy is written in the product's language.
- Talk to the human in the language they write in.
- Do not load docs you do not need for the task at hand.
- A phase is finished only when the human approves its checkpoint in `STATUS.md`.
- When a decision is made, write it to the right file before continuing.
- Commits are made under the project owner's git identity, in every kind of session. Branches from cloud sessions are merged with "Squash and merge".
