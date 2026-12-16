---
name: mmdup-doctor
description: Check which tools the mmdup pipeline can use are installed on this machine, what each is for, and how to add the missing ones.
disable-model-invocation: true
---

# Doctor

Check, do not install. The canonical list is `catalog/tools.md` next to this kit (the `kitPath` in `.claude/mmdup.json` when this skill is running inside a project): phase, command, and the rule that scanners run only against this project's own URL. For each tool report: present / missing, what it is used for in the pipeline, and the install command. Install only what the human then asks for. Record what is available in `docs/stack.md` under "Agents and tools". When this skill and the catalog disagree, the catalog wins — update this skill.

## Required
| Tool | Check | Used by |
|---|---|---|
| git, Node (version in `package.json` engines), pnpm | `git --version`, `node -v`, `pnpm -v` | everything |
| GitHub CLI, authenticated | `gh auth status` | issues in phases 2–7 |
| Matt Pocock skills in `.claude/skills/` and `.agents/skills/` | list both folders | phases 2 and 3 |

## Recommended
| Tool | What it adds | Used by | Install |
|---|---|---|---|
| Playwright MCP | Agents drive a real browser: click through flows, check screens | `qa-tester`, `ux-reviewer`, build review | Host MCP config + `npx @playwright/mcp@latest`, then `npx playwright install` |
| Chrome DevTools MCP | Performance traces, Lighthouse audits, console and network inspection | `performance-auditor` (fallback) | Host MCP config + `npx chrome-devtools-mcp@latest` |
| Lighthouse CI (`@lhci/cli`) | Authoritative performance budgets on key screens | `/mmdup-gate-performance`, `performance-auditor` | `npm install -g @lhci/cli` (or project devDependency). Check: `lhci --version` |
| SEOmator (`@seomator/seo-audit`) | Technical SEO crawl that can fail the SEO gate | `/mmdup-gate-seo`, `seo-auditor` | `npm install -g @seomator/seo-audit`. Check: `seomator --version` |
| squirrelscan | Optional second SEO/AX pass for agents; report-only, local audit only | `/mmdup-gate-seo` companion | `npm install -g squirrelscan`. Check: `squirrel --version`. Do not require `squirrel ci` (cloud) |
| Graphify | A map of the codebase so agents navigate instead of re-reading files. Set up on the first source files during build, then refreshed by git hooks. No file-count threshold | build phase | `uv tool install graphifyy` (the build phase runs `graphify hook install`) |
| Ponytail | Makes agents reuse existing code and platform features before writing new code | `builder` | Host-specific plugin install if available; otherwise skip |
| gitleaks | Finds secrets in the repo and its history | `security-auditor` | see the project's releases page; `gitleaks version` to check |
| Semgrep | Static security analysis | `security-auditor` | `pipx install semgrep`; check its docs for Windows support (it may need WSL) |

## Code health (project dev dependencies, added by the rule-enforcement issue in the spec phase)
| Tool | What it adds | Used by |
|---|---|---|
| ESLint with an import-boundaries rule | Fails the build when code imports across the allowed direction (`app` → `features` → `lib`/`ui`) | CI, `tech-lead` |
| An unused-code checker (for example knip) | Lists unused files, exports and dependencies | `/mmdup-health` |
| A copy-paste detector (for example jscpd) | Finds duplicated blocks | `/mmdup-health` |
| TypeScript `strict` and no-explicit-any | Keeps types honest | CI |

Check `package.json` and the lint config for these; report which are present.

## Optional
| Tool | What it adds | Note |
|---|---|---|
| ccusage | Shows where tokens went, per day and per session (`npx ccusage`) | Measure before adding token tools |
| rtk | Compresses the output of shell commands before the model reads it | Only affects shell commands, not file reads |
| Emil Kowalski skills, short list only: `emil-design-eng`, `animate`, `review-animations`, `animation-performance`, `remove-animations`, `choreograph` | Motion craft for identity and UI review. The full pack is 22 skills; installing all of them puts 22 descriptions into every session | `npx skills add emilkowalski/skills` for those six names. Not `write-swift`, `ask-sonner`, or the Expo skills |
| Trail of Bits security skills | Specialist security analysis | For a deeper audit than the gate |
| OWASP ZAP baseline scan | Scans a running site for common web vulnerabilities | Only ever against your own staging URL |
| A Search Console connection | Real search queries and clicks for your own site, free | After launch; used by `seo-auditor` and `/mmdup-operate` |
| Paid keyword data (DataForSEO, Ahrefs, Semrush) | Search volumes and competitor keywords | Paid; coverage for Persian queries is limited |

Host-built-ins (when present): context/usage inspectors and a pending-change security review. They are optional extras, not substitutes for the CLIs above.

Finish with a three-line summary: what is ready, what is missing that the next phase needs, what can wait.
