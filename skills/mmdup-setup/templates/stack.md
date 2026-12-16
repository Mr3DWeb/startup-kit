# Stack

Defaults for a new project. Change a line only with a reason, and record the reason in `docs/adr/`.

## Market
- Launch market: <Iran | international | both>
- May go international later: yes (default). This makes the rules under "International-ready" mandatory.
- UI languages at launch: <fa | en | ...> — direction: <rtl | ltr | both>
- Calendar: <Jalali | Gregorian | both>

## App
- Framework: Next.js (App Router) + TypeScript (strict)
- Styling: Tailwind CSS
- Package manager: pnpm
- Database: PostgreSQL — ORM: <undecided: Prisma | Drizzle>
- Auth: <undecided> (phone + SMS OTP is the usual need in Iran; email/OAuth internationally)
- Tests: Vitest (unit) + Playwright (end to end)

## International-ready (applies even to an Iran-only launch)
- No user-facing string is hard-coded in components; all copy goes through a message catalog keyed by locale.
- Layout uses logical CSS properties (`start`/`end`, `ps-`/`pe-`, `ms-`/`me-`), never left/right, so direction can flip.
- Dates and times are stored in UTC; calendar, digits and number formats are applied at display time from the locale.
- Money is stored as integer minor units together with a currency code.
- Phone numbers are stored in E.164.
- Payment, SMS, email and AI providers sit behind one interface each, so a provider can be swapped per market without touching callers.
- Nothing in the schema assumes a single country, currency or language.

## Hosting
- Where: <undecided: Runflare | Iranian VPS | other>
- How it deploys: <git push | Docker image | manual>
- Staging URL: <none yet>
- Production URL: <none yet>
- Backups: <how often, where, date of last restore test>

## External services
| Service | Purpose | Reachable from the host? | Cost driver | Fallback |
|---|---|---|---|---|
| | | | | |

## Constraints
- Services blocked by sanctions or filtering that the Iran deployment must not depend on:
- Budget ceiling per month:

## Agents and tools
- Parallel builders: 2
- Codebase graph (Graphify): <not set up | set up on DATE>
- Browser tools available to agents: <Playwright MCP | Chrome DevTools MCP | none>

## Commands
- Dev: `pnpm dev`
- Test: `pnpm test`
- Typecheck: `pnpm typecheck`
- Lint: `pnpm lint`
- E2E: `pnpm e2e`
