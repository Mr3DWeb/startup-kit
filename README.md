# mmdup

A fixed pipeline for taking a startup from idea to a running product, driven by coding agents. The commands and the agent team are the same for every product; only the files inside each project differ. It is not tied to one host: the same skills load in Claude Code, Cursor, Codex, Copilot, and similar tools that read Agent Skills.

Principle: **state lives in files, not in chat.** Every phase reads and writes the same files in the repo, so any phase can continue in a fresh session, on the web or locally, without losing anything. This is also the main way token use stays low.

## Install into a project

From the **project root** (any coding agent can run this):

```bash
npx --yes github:Mr3DWeb/startup-kit
```

That downloads mmdup and syncs into the current directory. Optional path and flags:

```bash
npx --yes github:Mr3DWeb/startup-kit -- /path/to/project
npx --yes github:Mr3DWeb/startup-kit -- --no-matt
```

Local checkout still works: `node path/to/startup-kit/scripts/sync.mjs .`

This copies the mmdup skills and agents into both `.claude/` and `.agents/` (copied, not symlinked — Windows-safe), plus the Matt Pocock skills mmdup relies on (from your global install), and writes `mmdup.json` in each. Product instructions live in `AGENTS.md`; `CLAUDE.md` is only `@AGENTS.md`. Commit `.claude/`, `.agents/`, `AGENTS.md`, and `CLAUDE.md`. Run the same command again any time; it only replaces what it installed and never touches project-specific skills or agents. Later, `/mmdup-update` does the whole refresh for you.

## Where each phase runs

| Work | Where |
|---|---|
| Talking phases: discovery, spec, go-to-market, operate | Any coding-agent host (local or cloud) with the repo checked out |
| Identity (needs a browser preview), build, gates, launch | Local host with a browser and the project tools installed |

A Claude Code web session can start with `/mmdup-web`, which also sets the session's git identity to the project owner's so the work is credited to them. Work done on the web lands on a branch with a pull request; squash-merge it and pull before continuing locally. Other hosts follow the same file state (`STATUS.md` + `docs/`).

## The pipeline

| # | Phase | Command | Output | Agents used |
|---|---|---|---|---|
| – | Setup (once) | `/mmdup-setup` | Project files; digest of old code if any | Explore |
| – | Adopt (existing code) | `/mmdup-adopt` | Inventory, drafted docs, look/codebase choices, proposed checkpoints | Explore |
| 0 | Discovery | `/mmdup-discovery` | `docs/product.md`; go / no-go decision on the idea | pricing-analyst, product-manager |
| 1 | Identity | `/mmdup-identity` | `docs/brand.md`; prototype screens approved in the browser | product-manager, copywriter, ux-reviewer, motion-specialist |
| 2 | Spec | `/mmdup-spec` | `CONTEXT.md`, ADRs, PRD, labelled issues | backend-reviewer, tech-lead (+ Matt Pocock skills) |
| 3 | Build | `/mmdup-build` | Code, closed issues | builder ×N, ux-reviewer, motion-specialist, product-manager |
| 4a | Gate: security | `/mmdup-gate-security` | `docs/audits/security-*.md` + issues | security-auditor |
| 4b | Gate: quality | `/mmdup-gate-quality` | `docs/audits/quality-*.md` + issues | qa-tester |
| 4c | Gate: performance | `/mmdup-gate-performance` | `docs/audits/performance-*.md` + issues | performance-auditor |
| 4d | Gate: SEO | `/mmdup-gate-seo` | `docs/audits/seo-*.md` + issues | seo-auditor |
| 5 | Go-to-market | `/mmdup-marketing` | Founder playbook in `docs/marketing/` | marketing-strategist, pricing-analyst, seo-auditor, copywriter |
| 6 | Launch | `/mmdup-launch` | `docs/audits/launch-*.md` | qa-tester, copywriter |
| 7 | Operate (weekly) | `/mmdup-operate` | `docs/ops/review-*.md` + issues | data-analyst, support-triage |

Phase 5 needs only the docs, so it can run while phase 3 is in progress.

Every phase ends at a checkpoint in `STATUS.md`. Only the human ticks a checkpoint. Gates and reviewers report; they never fix. Fixes go through issues and the build phase, so whoever wrote the code is never the one who approves it.

## Commands

### Utility

| Command | What it does |
|---|---|
| `/mmdup-setup` | Creates `STATUS.md` and `docs/` from templates, asks about name, market, stack, people and legacy code. If old code exists, stops and points at `/mmdup-adopt`. |
| `/mmdup-adopt` | Entry for a repo that already has product code: inventory, draft missing docs, look + continue/rebuild choices, propose earned checkpoints. Human ticks. |
| `/mmdup-next` | Reads `STATUS.md` and says which phase the project is in, what blocks the checkpoint, and what to run next. Use it whenever you are unsure. |
| `/mmdup-web` | Prepares a Claude Code cloud session: checks branch, mmdup files, tools and missing environment variables, installs dependencies if code will run, then reports project state. |
| `/mmdup-health` | Codebase health check against `docs/engineering.md`: boundaries, duplication, dead code, hotspots, test gaps. Writes a report and opens refactoring issues. After each milestone and monthly. |
| `/mmdup-doctor` | Checks which supporting tools are installed, what each is for, and how to add missing ones. |
| `/mmdup-update` | Updates the mmdup source, the Matt Pocock skills and installed tools, then re-syncs into the project. Local only. |
| `/mmdup-brief` | Rewrites the human product brief UI (`docs/brief/`) and `docs/founder-brief.md` from `STATUS.md` + `docs/`. |
| `/mmdup-landing` | Always-available public landing orchestrator: Brief → Copy → Direction → Build → Check, with approval between steps. |

### Phases

| Command | What it does |
|---|---|
| `/mmdup-adopt` | For a product that already has code: inventory, draft missing docs, choose keep/redesign look and continue/rebuild, propose earned checkpoints. Human ticks. Then `/mmdup-next`. |
| `/mmdup-discovery` | Interviews the founder one question at a time, rejects vague answers, cuts MVP scope, checks unit economics, has the product manager attack the idea, and ends with go / go with changes / parked. |
| `/mmdup-identity` | Brand personality, optional name check, three distinct visual directions, a throwaway `/design-lab` route to judge real screens in the browser, then tokens, voice and copy. No design tool needed. |
| `/mmdup-spec` | Settles open stack decisions as ADRs, runs Matt Pocock's grilling, reviews the data model, writes the PRD, splits it into vertical-slice issues labelled `ready-for-agent` / `ready-for-human` and `needs-eyes`. |
| `/mmdup-build` | Orchestrator. Runs builders in parallel worktrees (count set in `docs/stack.md`), re-runs checks itself, reviews diffs, checks UI in a browser, and waits for the human on `needs-eyes` issues only. Also accepts "do issue N". |
| `/mmdup-gate-security` | Independent security audit. Pass = no open blocker/high finding. |
| `/mmdup-gate-quality` | Test suite and CI check, plus a hands-on QA pass in a real browser. |
| `/mmdup-gate-performance` | Measures a production build against fixed budgets (LCP, INP, CLS, bundle size, server response) via Lighthouse CI. |
| `/mmdup-gate-seo` | Audits public pages with SEOmator (gate) plus checklist; optional squirrelscan for agent-experience misses. |
| `/mmdup-marketing` | Builds the founder's go-to-market playbook: positioning, pricing, messaging, keywords, launch plan, one-page brief. |
| `/mmdup-launch` | Verifies production and product readiness item by item, with evidence. Does not deploy. |
| `/mmdup-operate` | Weekly review: numbers, feedback, reliability, cost; at most three decisions; issues; updated evidence in `docs/product.md`. |

## The team (agents)

Only `builder` writes code. Everyone else returns findings.

| Agent | Role in a company | Called in | Returns |
|---|---|---|---|
| `product-manager` | Product manager | Discovery (idea review); identity and build checkpoint (experience review) | Verdict, weakest points with the cheapest test for each, cut list; whether the screens serve the core loop, scope leaks, events to track |
| `pricing-analyst` | Finance / pricing | Discovery, go-to-market | Cost to serve a user, pricing model, tiers, break-even, what to test |
| `copywriter` | UX writer / copywriter | Identity, landing, go-to-market, launch | Brand voice, interface copy, full landing copy, announcement copy; copy review |
| `ux-reviewer` | Product designer | Identity, build | Usability, states, token consistency, direction, mobile, accessibility findings |
| `motion-specialist` | Motion / design engineer | Identity, build | Motion system; animation review with exact values |
| `backend-reviewer` | Backend lead + DevOps | Spec | Data model, API, hosting, backups, CI findings; decisions the founder must make |
| `tech-lead` | Tech lead / architect | Spec (design mode), health check | Starting architecture and enforceable rules; codebase drift findings sized as refactoring issues |
| `builder` | Engineer | Build | One issue implemented with TDD, with a verified report |
| `security-auditor` | Security engineer | Security gate | Evidence-backed findings with severity; coverage list |
| `qa-tester` | QA | Quality gate, launch | Reproducible bugs from using the app in a browser; friction notes |
| `performance-auditor` | Performance engineer | Performance gate | Measured numbers per screen, causes, fixes |
| `seo-auditor` | SEO specialist | Go-to-market (keyword mode), SEO gate (audit mode) | Search-intent map and content gaps; technical SEO findings |
| `marketing-strategist` | Head of marketing | Go-to-market | Positioning, segments, competitors, channel plan, launch plan, founder brief |
| `data-analyst` | Product analyst | Operate | Funnel, real-vs-noise changes, drop-off points, missing data |
| `support-triage` | Support lead | Operate | Counted feedback themes, urgent items, draft issues, replies needed |

Product-specific specialists (for example an evaluator for the quality and cost of AI answers) belong in that project's own `.claude/agents/` or `.agents/agents/`, not here. Sync never overwrites them.

## Project files

| File | Holds |
|---|---|
| `STATUS.md` | Current phase, checkpoints, open decisions, people, log |
| `AGENTS.md` | Product instructions for every coding agent (source of truth) |
| `CLAUDE.md` | `@AGENTS.md` only |
| `docs/product.md` | User, problem, MVP, positioning, business model, riskiest assumptions, evidence |
| `docs/brand.md` | Personality, voice, colour and type tokens, motion |
| `docs/stack.md` | Market, stack, international-ready rules, hosting, services, commands, parallel builders |
| `docs/engineering.md` | The rules every code change follows: folder structure, import direction, data and validation, tokens, errors, types, tests |
| `docs/legacy-notes.md` | Logic worth keeping from discarded code |
| `CONTEXT.md`, `docs/adr/`, `docs/agents/` | Domain language, decisions, tracker setup (Matt Pocock layout) |
| `docs/design/` | Screenshots of approved screens |
| `docs/audits/` | Gate and launch reports |
| `docs/marketing/` | Founder go-to-market playbook |
| `docs/ops/` | Metric definitions and weekly reviews |
| `.claude/mmdup.json` / `.agents/mmdup.json` | Installed mmdup version and source path (`.claude` is canonical) |

All project files are in English. Product copy is in the product's language. Conversation follows the language the human writes in.

## Defaults baked in

- Next.js (App Router), TypeScript strict, Tailwind, PostgreSQL, pnpm, Vitest, Playwright.
- Iran first, international possible: message catalog for all copy, logical CSS properties, UTC storage, money as minor units plus currency code, E.164 phones, providers behind interfaces. These apply even to an Iran-only launch.
- Code structure: thin routes in `app/`, self-contained `features/`, shared `lib/` and `ui/`; imports point one way. Rules live in `docs/engineering.md` and are enforced by lint and CI where possible.
- Two parallel builders. Raise it in `docs/stack.md` if the usage limit allows.
- Issue labels: `ready-for-agent`, `ready-for-human`, `needs-eyes` (human looks before merge).
- Severity scale in every report: blocker, high, medium, low. A gate passes with no open blocker or high.

## External pieces

mmdup depends on one external skill set and can use several tools. The canonical list — what each tool is for, which phase runs it, and where a scanner is allowed to point — is `catalog/tools.md`. `/mmdup-doctor` checks the machine against that list.

- **Matt Pocock skills** (required for spec and build): grilling, PRD, issues, TDD, code review. Copied into each project by sync so they also load on the web.
- **Browser tools:** Playwright MCP (drive flows) and Chrome DevTools MCP (performance traces, Lighthouse fallback) for QA, UX and performance agents.
- **Performance gate:** Lighthouse CI on key screens (authoritative). Bundle analyzer / build stats; k6 on the core endpoint. Field `web-vitals` after launch.
- **SEO gate:** SEOmator (fails the gate). Optional squirrelscan local audit for agent-experience misses (report-only; not `squirrel ci`). Server HTML still checked with `curl`.
- **Token and context:** Graphify (codebase map, set up on the first source files during build, refreshed by git hooks), Ponytail (less duplicate code), ccusage (measure), rtk (shorter shell output). Skills stay out of context until their command is run (`disable-model-invocation`).
- **Human guide (Persian PDF):** `catalog/mmdup-guide.pdf`.
- **Security:** gitleaks, Semgrep, Nuclei / OWASP ZAP baseline against your own staging only.
- **Search data:** a Search Console connection after launch; paid keyword APIs are optional.
- **Project management:** GitHub Issues with labels and milestones. No extra tool.

## Changing mmdup

Edit the source folder, bump the version in `.claude-plugin/plugin.json`, then re-sync the projects.

- A phase's behaviour: `skills/mmdup-<name>/SKILL.md`
- A specialist's checklist: `agents/<name>.md`
- Project file templates: `skills/mmdup-setup/templates/`
- Which Matt Pocock skills are copied: `scripts/matt-skills.json`

When an agent misses something in a real project, add that one line to its checklist. The pipeline improves by accretion from real use, not by rewrites.
