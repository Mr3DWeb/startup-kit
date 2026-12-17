---
name: mmdup-landing
description: Always-available. Build or refresh the public landing page in five gated steps - Brief, Copy, Direction, Build, Check - with human approval between each.
disable-model-invocation: true
---

# Landing page

Always available. Not a STATUS lifecycle checkpoint. The founder owns marketing; this skill turns product + brand (+ optional playbook) into a real public landing route.

Stop after every step until the human approves. Do not start the next step early. Do not mix copy, design, and SEO in one shot.

## Prerequisites

Read only what exists:

1. `STATUS.md`
2. `docs/product.md` (required — if missing, say run `/mmdup-discovery` first and stop)
3. `docs/brand.md` (preferred — if thin or missing, Direction does a mini-identity; do not run full `/mmdup-identity` unless the human asks)
4. `docs/stack.md` (Market: languages, direction; commands for preview and production build)
5. `docs/engineering.md` (public-page rules, tokens, no hard-coded strings)
6. `docs/marketing/messaging.md` and `docs/marketing/brief.md` when present (from `/mmdup-marketing`)

Runs best locally (needs a browser preview). Talk in the human's language; write durable docs in English except product copy, which is in the launch language.

## Outputs

Rewrite or create each run (do not append forever):

- `docs/marketing/landing.md` — brief, approved copy, direction choice, route path, open decisions, log of approvals
- Real landing route in the app (default `/` unless `docs/product.md` or the human names another path)
- Screenshots under `docs/design/landing/` after Build approval
- `docs/audits/landing-YYYY-MM-DD.md` after Check (perf + SEO for this route only)

Hard visual and public-page rules: read [`LANDING-RULES.md`](LANDING-RULES.md) before Direction and Build.

---

## 1. Brief

**Goal:** one sentence for who the page is for, what job it does, and the single primary action.

Ask one question at a time when the docs do not already answer:

1. Who lands here (beachhead segment)?
2. What should they do on this visit (one primary CTA)?
3. What proof are we allowed to show today (nothing invented)?
4. Route path (`/` or other)?

Write the Brief section of `docs/marketing/landing.md`. **Stop.** Show it in the human's language. On approval, record the date and continue.

---

## 2. Copy

**Goal:** full landing copy approved before any pixels.

1. If `docs/marketing/messaging.md` exists, start from its pitch, value props, and landing outline.
2. Spawn `copywriter` in **landing** mode with: the Brief, `docs/product.md`, voice from `docs/brand.md`, messaging if present, and `docs/marketing/keywords.md` if present.
3. It returns: hero (headline, sub, primary CTA, optional secondary CTA), 3 value blocks, social-proof slot only if Brief allowed real proof, objection/FAQ if needed, final CTA. Launch language + one-line English notes.
4. Present the copy. Revise until the human approves. Paste the approved text into `docs/marketing/landing.md` under Copy.

**Stop.** No Direction or CSS until copy is approved.

---

## 3. Direction

**Goal:** one visual direction the human likes, grounded in brand tokens when they exist.

1. Read [`LANDING-RULES.md`](LANDING-RULES.md).
2. **If `docs/brand.md` has approved tokens:** propose how the landing uses them (hero treatment, type roles, motion attitude, one memorable element). Do not invent a second brand.
3. **If brand is missing or thin:** propose **two** distinct directions (palette hex, type pairing for the product's scripts, shape language, motion attitude, who each appeals to). Not two hues of one idea. Optional: a tiny throwaway preview route (e.g. `/design-lab/landing`) marked `noindex` — never the production landing.
4. Show references or a quick coded preview at 375px and desktop. Human picks or mixes.
5. Record the choice and any token gaps in `docs/marketing/landing.md`. If motion is non-trivial and `docs/brand.md` has no Motion section, spawn `motion-specialist` in define mode and paste a short Motion block into `landing.md` (or brand.md if the human wants it global).

**Stop.** On approval, continue.

---

## 4. Build

**Goal:** production landing route with approved copy and direction.

1. Read [`LANDING-RULES.md`](LANDING-RULES.md) again and the approved sections of `docs/marketing/landing.md`.
2. Implement the real route on the project's stack. Use brand tokens only (no hard-coded hex/strings that bypass the catalog). Shelf blocks (React Bits / shadcnblocks) only when the human picks one and JS weight fits the page budget — copy into the project and theme; do not add whole catalogs.
3. Write public-page markup while building (title, one h1, server text, lang/dir, canonical, share meta).
4. Start the app; check 375px and desktop yourself. Spawn `ux-reviewer` on the running page + `docs/brand.md` + approved copy. If motion is material, spawn `motion-specialist` in review mode.
5. Present findings; fix what the human accepts. Save screenshots to `docs/design/landing/`.

**Stop.** On visual approval, continue. Add a Log line to `STATUS.md` (landing built / refreshed — route path).

---

## 5. Check

**Goal:** measured perf + SEO for this landing only. Report; do not silently restyle.

1. Production build URL from `docs/stack.md` (staging or local `build` + `start`). Never measure `pnpm dev`. Own URL only.
2. Spawn `performance-auditor` with that URL and this route as the key screen. Budgets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, first-load JS ≤ 200 kB gzipped (justify if over for 3D).
3. Spawn `seo-auditor` in audit mode for this public route (and SEOmator / curl checklist from `catalog/tools.md` when tools exist). Scope: this page, not the whole site gate.
4. Write `docs/audits/landing-YYYY-MM-DD.md` with numbers, tool names, and findings.
5. Open issues for `blocker`/`high`. Fix only what the human prioritizes — return to Build for code fixes, then re-check.

**Stop.** Summarise pass/fail in the human's language. Suggest `/mmdup-gate-seo` and `/mmdup-gate-performance` later for the full public surface. Do not tick lifecycle checkpoints from this skill.
