# Tool catalog

One list for every phase. Skills and `/mmdup-doctor` read this file. Add a tool here first, then name it in the one skill that runs it.

A tool supports a review. It never replaces the agent's checklist, and it never "fixes" a gate. Gates report. Builders fix. The human ticks the checkpoint.

## Rules

1. **Own targets only.** Nuclei, OWASP ZAP, k6, and any scanner run only against a URL written in `docs/stack.md` as this project's local production build or its own staging. Never against a third party, a competitor, or a URL the human did not name.
2. **CLI over host magic.** A skill says the command (`nuclei`, `npx lighthouse`, `pnpm test`). Install lines may mention Claude Code, Cursor, or a plain binary. The procedure stays the same.
3. **Measure or point at a line.** A performance, security, or SEO finding without a number or a `file:line` is an opinion and does not fail a gate.
4. **Iran-first reachability.** If the launch market is Iran, the running product must not depend on a foreign SaaS that the host cannot reach. Record the choice in `docs/stack.md`. Agents may still use foreign tools on the founder's machine.
5. **Optional packs stay off** until setup or an ADR turns them on. A 3D pack must not run on a product that has no 3D.
6. **Write the rule in the phase that creates the thing. The later gate only catches misses.** Public HTML follows the public-page rules in `docs/engineering.md` while it is written. `/design-lab` and logged-in screens are `noindex` and are not SEO work. Motion, tokens, and RTL apply to the prototype too.
7. **One skill in context.** Every mmdup skill sets `disable-model-invocation`, so its body loads only when the human runs that command. A phase spawns only its own agents. This catalog and `catalog/map.html` are for the human. Agents open them only when the running skill names them.
8. **Graphify starts with the first source file** during build, then refreshes on commit. Discovery and spec do not run it, because there is no code to map. There is no 100-file threshold.

## Hosts

Skills are [Agent Skills](https://agentskills.io/specification): a folder with `SKILL.md`. Cursor, Copilot, and Codex read `.agents/skills/` and `.claude/skills/`. Claude Code reads `.claude/skills/`.

`scripts/sync.mjs` copies the same skills and agents into both `.claude/` and `.agents/` (copy, not symlink — this kit is used on Windows). Product instructions live in `AGENTS.md`. `CLAUDE.md` contains only `@AGENTS.md`. Sync writes a `mmdup.json` manifest in each host folder; `.claude/mmdup.json` is canonical.

Subagent files in `agents/` are role checklists. Claude Code loads them as agents. Other hosts get the same file as the prompt when the phase skill says "spawn this role".

## By phase

| Phase | Already in the pipeline | Tool to use | When it runs |
|---|---|---|---|
| 0 Discovery | Founder interview, `pricing-analyst`, `product-manager` | WebSearch for the cheapest real-world test (a named competitor, a real price). No code tools. | Before any design spend |
| 1 Identity | Three directions, `/design-lab`, `copywriter`, `ux-reviewer`, `motion-specialist` | Real browser at 375px and desktop. Matt Pocock `prototype` if present. Emil Kowalski short list for motion. React Bits and shadcnblocks only when the human picks a block and it fits the direction and the page budget. | Local, needs a preview |
| 2 Spec | `grill-with-docs`, ADRs, `backend-reviewer`, `tech-lead`, PRD, issues | Matt Pocock skills listed in `scripts/matt-skills.json`. `gh` for issues. | After identity |
| 3 Build | `builder` with TDD, browser check on UI diffs | Vitest, Playwright, the commands in `docs/stack.md`. Graphify on the first source files, then on every commit. | Local or worktrees |
| 4a Security | `security-auditor` checklist | gitleaks, Semgrep, `pnpm audit`, Nuclei. ZAP baseline is the optional deeper pass. | After a staging URL or a local production build exists |
| 4b Quality | Test suite + `qa-tester` | Vitest, Playwright, `@axe-core/playwright`, CI on every push | Same |
| 4c Performance | Budgets: LCP, INP, CLS, JS weight, server p95 | **Lighthouse CI** (authoritative). Fallback: `npx lighthouse` median of two runs. Bundle stats or `@next/bundle-analyzer`. k6 on the one core endpoint | Production build only, never `pnpm dev` |
| 4d SEO | Crawl, metadata, structured data, intent, answer-engine readiness | **SEOmator** fails the gate (local CLI). Optional **squirrelscan** report-only for agent-experience misses. `curl` + `seo-auditor` checklist still apply. Search Console after launch | Public pages only |
| 4e Legal | Launch mentions terms and privacy in one line | Checklist below. c15t when anything non-essential is stored in the browser. | Before launch, whenever personal data, payments, or cookies exist |
| 5 Go-to-market | Positioning, pricing, keywords, messaging, launch plan | `seo-auditor` keyword mode. Search Console or a paid keyword API if connected; volumes stay "unknown" otherwise. | Can run during build |
| 6 Launch | Evidence checklist, does not deploy | The four gates plus legal, a tested backup restore, first-party analytics events | Human deploys |
| 7 Operate | Weekly numbers, feedback, at most three decisions | The events in `docs/ops/metrics.md`. Search Console. The host's logs or error tracker. | Weekly |
| Health | After each milestone | knip, jscpd, `tech-lead` health mode | When code exists |
| Founder brief | `/mmdup-brief` | Rewrites `docs/brief/` (interactive UI) and `docs/founder-brief.md` in the human's language from `STATUS.md` + `docs/`. High-level, human issues, screens. | End of every phase, or on demand |

## Security tools

Use them in this order. Each layer sees a different failure.

| Tool | Sees | Command shape | Gate rule |
|---|---|---|---|
| gitleaks | Secrets in the tree and history | `gitleaks detect` | A confirmed secret is a blocker. Report the location, never the value. |
| Semgrep | Risky patterns in code | `semgrep scan --config auto` | Report a hit only after confirming it in the code. |
| pnpm audit | Known-bad dependencies that are reachable | `pnpm audit --prod` | High or critical and reachable fails the gate. |
| Nuclei | Known misconfigurations and exposures on a running app | See below | Critical or high on the project's own URL fails the gate. |
| OWASP ZAP baseline | Optional second passive scan | Baseline only, own staging URL only | Same severity rule. Skip when Nuclei already ran and time is short. |

Nuclei, on the project's own URL only:

```
nuclei -u <staging-or-local-url> -severity critical,high -exclude-tags fuzz,dos,intrusive -jsonl -o nuclei.jsonl
```

Do not pass `-fuzz`, `-headless`, or a target that is not in `docs/stack.md`. Default community templates are enough. Custom exploit templates are out of this kit. In CI, run Nuclei after a staging deploy (`projectdiscovery/nuclei-action` v3), not on every keystroke. Pin the template set and update it on a schedule so a new template is not a surprise failure.

Windows: Nuclei ships a Windows binary. Semgrep may need WSL; if it is missing, the gate says "not checked" and does not pretend it ran.

## Quality and frontend

| Tool | Job |
|---|---|
| Vitest | Unit and logic tests. A builder writes the failing test first (Matt Pocock `tdd`). |
| Playwright | End-to-end of the core loop, and the hands-on pass when Playwright MCP is connected. Screenshot diffs (`toHaveScreenshot`) for key screens after identity is approved. |
| `@axe-core/playwright` | Serious accessibility violations on the key screens. A serious violation is a high finding inside the quality gate. |
| ESLint import-boundaries | Enforces `app` → `features` → `lib` / `ui`. |
| knip | Unused files, exports, dependencies. Health check. |
| jscpd | Duplicated blocks. Health check. |
| TypeScript strict | Already the default. |

Playwright MCP (click through flows) and Chrome DevTools MCP (console, network, traces) are the browser tools. Install once per machine. Each host has its own MCP config; the skill only requires that some browser tool can open the URL.

## Performance

Budgets stay the ones in `mmdup-gate-performance`: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, first-load JS ≤ 200 kB gzipped, core action p95 ≤ 800 ms excluding third-party AI.

SEOmator and squirrelscan may report performance hints. They do **not** fail the performance gate. Lab truth for budgets is Lighthouse CI (or a median of two Lighthouse CLI runs when LHCI is not set up yet).

| Tool | Job |
|---|---|
| Lighthouse CI (`@lhci/cli`) | Authoritative gate. Assert the budgets on the key screens of a production build. Fail the gate on regression or over-budget. Own URL only. |
| Lighthouse CLI | Fallback when LHCI is not installed: `npx lighthouse <url> --preset=perf --form-factor=mobile --output=json`. Two runs, report the median. Chrome DevTools MCP is the last fallback. |
| `@next/bundle-analyzer` | Name the modules that make a route heavy. Build stats are enough when the analyzer is not installed. |
| k6 | A short test of the single core endpoint on the project's own URL. Small load, long enough to read a p95. Not on every push. |
| web-vitals | Field numbers after launch, read in operate. Lab numbers stay the gate. |
| Unlighthouse | Optional later: site-wide Lighthouse when there are many public URLs. Does not replace LHCI on the core-loop screens. |

3D and WebGL pages state their JS weight and justify it. The rest of the budget still applies. Heavy viewers are lazy-loaded.

## SEO tools

Same split as security: builders write public-page rules into the HTML; the gate measures what they missed. Only **SEOmator** may fail the SEO gate. squirrelscan is a second pass that opens issues for non-duplicate findings (especially agent experience); it must not double-fail the same title/H1/canonical miss.

| Tool | Sees | Command shape | Gate rule |
|---|---|---|---|
| SEOmator (`@seomator/seo-audit`) | Technical SEO across a crawl: crawlability, on-page, schema, redirects, hreflang, CWV via browser when asked, AI/GEO readiness | `seomator audit <own-url> --format json` (add `--cwv` / `--render` when Chrome is available). Project gates in `seomator.toml` | Exit `1` (score below `--fail-under`, or a `fail_ci` rule failed/unevaluated) is a gate failure after the auditor confirms the finding. Exit `2` = could not run → "not checked", not a fake pass. |
| squirrelscan | Broader site QA for agents: SEO + a11y + perf hints + security headers + agent experience (llms.txt, AI crawlers, AGENTS.md) | Local only: `squirrel audit <own-url> -f json` (or `-f llm` for the agent). Prefer `--rule-include` for `ax` / on-page when SEOmator already ran | Report-only for the SEO gate. Do **not** use `squirrel ci` (that command is cloud-credited). Do not fail the gate on findings SEOmator already filed. |
| `curl` + checklist | Server HTML the crawler sees | `curl -sL` each public URL | Still required: confirms SSR text without trusting a tool score. |

Install: `npm install -g @seomator/seo-audit` and (optional) `npm install -g squirrelscan`. Windows: both work via npm; squirrel also has `install.ps1`. Telemetry: prefer `DO_NOT_TRACK=1` / project settings off in CI.

Own URL only — the staging or local production URL written in `docs/stack.md`. Never a competitor.

## SEO and visibility to AI systems

The SEO gate checks crawlability, server-rendered text, metadata, structured data, and answer-engine readiness. One gate, two checklists. SEOmator runs first; the auditor still walks the checklists and the server HTML.

Search checklist: `seo-auditor` audit mode + SEOmator JSON.

Answer-engine checklist, same gate:

- The answer to the page's main query is in the first screen of server HTML, in the user's language.
- JSON-LD matches the visible text (Organization or SoftwareApplication, FAQ only when the page shows those questions).
- The product name, creator, and canonical URL are consistent across the home page, the schema, and `docs/product.md`.
- `robots.txt` is an explicit decision about AI crawlers, written in `docs/stack.md`. Blocking them and allowing them are both valid. Silence is not.
- Content that exists only inside a canvas or a WebGL scene has an HTML text equivalent.
- squirrelscan agent-experience findings (when the tool ran) are triaged here: missing `llms.txt` stays advisory unless the product has docs agents must read.

`/llms.txt` is optional and must not fail the gate by itself. Major search engines have not made it a ranking requirement. Add it when the site has docs an agent should read. If it exists, it is markdown, starts with one H1, and every link returns 200.

Search Console is the source of real queries after launch. Paid keyword APIs stay optional. Persian volumes are often missing; unknown stays unknown.

## Legal, cookies, and consent

This is a checklist and a draft, not legal advice. The report says a lawyer should review it before the product takes real users.

Run when the product stores personal data, takes payment, or sets anything beyond a strictly necessary cookie.

| Check | Pass looks like |
|---|---|
| Data inventory | A table in `docs/legal/inventory.md`: what is collected, why, where it is stored, how long, who it is sent to. |
| Pages | Privacy, terms, and a cookie page exist in the product's language. Each page is marked as a draft. |
| Necessary vs optional | Session and security cookies are listed as necessary. Analytics, marketing, and embeds are optional. |
| Consent UI | If any optional storage exists, a banner blocks it until a choice, Reject works, the choice survives reload, and a footer link reopens the choice. c15t is the default implementation on Next.js. |
| No pre-consent calls | On a production build, rejecting consent leaves analytics and marketing hosts silent. Verified in the network log. |
| Payments and age | If money moves, the terms say so and the payment provider is behind the interface in `docs/stack.md`. If the product is not for children, the age assumption is written down. |
| Market | Iran-only, EU, or both, taken from `docs/stack.md`. The draft names which regime the founder believes applies and what was not reviewed. |

c15t does not write the policy and does not prove compliance. It only stores the choice and gates scripts that are registered with it.

## Go-to-market, landing, and content

The current phase writes a handoff package and stops. That fits a founder who has a marketing owner. When the People table says the founder is also the marketing owner, the same phase continues and produces the assets:

- A real landing route using the approved tokens in `docs/brand.md`, copy from `copywriter`, and the first-screen test in the SEO checklist.
- `docs/marketing/content/` with the first launch post, the first three product posts, and the in-app empty/error strings already reviewed.
- No invented testimonials, user counts, or guarantees.

Social voice for the founder's personal accounts stays in his personal skills. This kit only writes words the product itself publishes.

Distinctiveness check, during identity, before the landing is built: if the direction could be any default Tailwind template, it is not approved. Three directions must differ in type, shape, and motion, not only in hue. References go in `docs/brand.md`. The human still approves by looking at a real screen.

## Product sense for the founder

Skill: `/mmdup-brief`. On demand (and ideally at the end of every phase) it rewrites:

- `docs/brief/` — interactive brief UI (phase, size, decisions, remaining human issues, screens, plain architecture, day/night).
- `docs/founder-brief.md` — the same facts as a short markdown page in the human's language.

The brief holds:

- What the product does, in one short paragraph a friend could repeat.
- The decisions made so far and why, taken from ADRs and `STATUS.md`.
- How the app is shaped now, in plain layers — not a stack dump.
- Remaining work as human problems (what blocks the user or the phase).
- Screens from the real app when they exist.
- The single next command.

Agents read the English docs. These outputs are for the human. They are rewritten, not appended, so they stay short. The log of what happened stays in `STATUS.md`. Template live sample: `catalog/brief/`.

## 3D pack (off unless the product needs generated models)

[Sculta](https://github.com/wrong-nebula/sculta) builds watertight solid assets for agents: a small Rust binary, a pipe language, CLI, and an MCP server (`npx -y -p sculta-3d sculta-mcp`). It exports GLB, STL, OBJ, 3MF, STEP, preview PNG, and SVG drawings.

| Job | Tool |
|---|---|
| Generate and check a solid (booleans, bevels, clearance, watertight) | Sculta |
| Show it in the product | The project's own Three.js / React Three Fiber stack |
| Motion of the interface around it | `motion-specialist` and the GSAP skills already on the machine |
| Weight and frame cost | The performance gate's 3D checks |

Sculta replaces headless Blender for agent-built solids. Blender stays available when the asset needs something Sculta's solid kernel does not express. The pack does not run for a normal CRUD product.

## Analytics and errors

| Need | Default |
|---|---|
| Core loop events (signed up, did the action, came back) | A first-party table the app writes. Operate reads it even if every external service is down. Event names live in `docs/ops/metrics.md`. |
| A dashboard | Umami, self-hosted, optional. Add it only when the first-party table is already in place. |
| Errors the founder will see | The host's log alerts, or Sentry if the host can reach it. The launch checklist already requires one of these. |

## Explicitly not in the default kit

| Thing | Why it stays out |
|---|---|
| Figma as a required step | The human approves real screens in the browser. |
| A paid SEO suite | Volumes are marked unknown without one. |
| Chromatic or a visual-cloud account | Playwright screenshots stay in the repo. |
| Nuclei fuzzing, custom exploits, scans of other people's sites | Out of scope. The gate is a regression check on the founder's own app. |
| A legal-advice generator | The legal phase drafts and checks. A lawyer reviews. |
| Product-specific judges (for example "are the AI answers good") | Those live in that project's own `.claude/agents/` or `.agents/agents/`. Sync does not overwrite them. |

## Skills still to write

The rows above that say "planned" or "when the founder is the marketing owner" are decisions. The skills do not exist yet. Build them in this order, one at a time, without rewriting phases that already work:

1. `mmdup-adopt` — the entry phase for a product that already has code. See below.
2. Point `/mmdup-doctor` and the security gate at this file, and add the Nuclei command to `security-auditor`.
3. `mmdup-gate-legal` and a `docs/legal/` template.
4. Accessibility inside the quality gate (`@axe-core/playwright`).
5. Landing and first content inside `mmdup-marketing`, only when the founder is the marketing owner.
6. `mmdup-3d`, off by default.

## Phase — Adopt (a product that already has code)

This is its own phase, run once, before the lifecycle phases are treated as blank. Command: `/mmdup-adopt`. It does not replace discovery, identity, spec, or build. It decides where this repo enters them.

1. One subagent reads the repo and writes an inventory: what the product is, which screens and rules exist, which of `docs/product.md`, `docs/brand.md`, `docs/stack.md`, `docs/engineering.md` are missing or thin. It does not judge taste and it does not edit code.
2. Draft the missing docs from that evidence. Ask the human, one question at a time, only what the files and the code cannot answer.
3. Show the current screens. The human chooses: keep this look, or redesign (identity runs, including a new prototype).
4. The human chooses the codebase: continue on it, or rebuild. A rebuild still captures `docs/legacy-notes.md` first (rules, prompts, schemas, abandoned attempts). Nothing is deleted until the human says the digest is enough. Then build starts from the walking skeleton like a new codebase.
5. Propose which lifecycle checkpoints are already earned, with evidence. The human ticks. An agent never ticks.
6. `/mmdup-next` runs the first open phase. Questions the code already answered are not asked again.

## Component shelf

React Bits and shadcnblocks are optional sources of components, chosen and reviewed per screen. A direction that does not fit them is built by hand. That outcome is normal. Weight is decided in the same review: a block that pulls Motion, GSAP, or Three for a small moment has to fit the page budget or it is not used.
