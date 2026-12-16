---
name: mmdup-brief
description: Build or refresh the human product brief UI from STATUS.md and docs/. Writes docs/brief/ and a short docs/founder-brief.md in the founder's language.
disable-model-invocation: true
---

# Product brief

Goal: give the founder a clear, human view of where the product is — phase, size, decisions, what is left, screens, and architecture — without burying them in engineering detail.

Talk to the human in their language. The interactive brief copy is in their language. Keep English labels only for the nav keys (`Phase`, `Size`, `Decisions`, `Remaining`, `Screens`, `Architecture`) and the product/phase names already used in English docs.

## Outputs

1. `docs/brief/` — copy the HTML template from `${CLAUDE_SKILL_DIR}/templates/` (`index.html`, `brief.css`, `brief.js`). Overwrite those three when refreshing so the UI stays current. Do not copy `data.example.js` into the project; it is only the schema sample.
2. `docs/brief/data.js` — rewrite every run. Shape must match `templates/data.example.js` (same export as `templates/data.js`).
3. `docs/founder-brief.md` — rewrite every run. Short markdown twin of the same facts (one screen of reading). Agents keep reading the English docs; this file is for the human.

Never invent screenshots. If no real screen files exist, leave `src` empty and write honest captions; the UI shows a labeled placeholder.

## How to gather facts

Read only what you need:

1. `STATUS.md` — current phase, open decisions, latest log lines.
2. `docs/product.md` — what the product is, for whom.
3. `docs/adr/` (if present) — decisions and why.
4. Open issues / remaining work — GitHub issues, Linear, or whatever the repo already uses. Prefer milestone or label that means "blocks the current phase".
5. `docs/brand.md` — voice, personality, colors, logo path, do/don't.
6. Screens — Playwright shots, `docs/brief/screens/`, or paths already linked from brand/prototype docs.

## Writing rules

- Human language. An issue title sounds like a person stuck, not a ticket (`کاربر هنوز نمی‌تواند سفارش را لغو کند`, not `POST /orders/:id/cancel 501`).
- High level only. Architecture is three plain layers max, each with one sentence about what the user or business gets — no stack dump, no folder trees, no library lists.
- Brand block is always filled when `docs/brand.md` exists: tagline, voice, personality chips, about, colors, do/don't. Logo path goes in `brand.logo` when a file exists; otherwise leave empty (letter mark).
- Short. Aim for ≤5 remaining items, ≤5 decisions. Screens can be many — the UI shows a compact strip and opens a gallery on click.
- Priority is only `important` or `wait`.
- `nextStep.label` is one concrete human action. `nextStep.command` is the single mmdup command that should run next (from the same logic as `/mmdup-next`).
- `size.scale` is one of `XS | S | M | L | XL` with a plain-language summary.
- Every Persian (or other RTL) string in `data.js` must be natural prose; the UI already forces `direction: rtl` on `.fa` blocks.
- Do not put a hero question at the top. Brand identity owns that space. The header lockup is always `mmdup` + product name.

## `data.js` checklist

Export `brief` with: `name`, `lang`, `themeDefault` (`light` preferred unless the human asked for dark), `phase`, `brand`, `nextStep`, `size`, `phaseDetail`, `decisions`, `architecture`, `remaining`, `screens`.

If a section has nothing real yet, keep an empty array or a single honest sentence — do not pad with filler.

## `docs/founder-brief.md` shape

Rewrite, do not append:

```md
# mmdup · <Product> — خلاصه برای خودم

**فاز الان:** ...
**حجم:** ...
**قدم بعدی:** ... (`/mmdup-...`)

## هویت برند
لحن، شخصیت، رنگ‌ها، انجام بده / نده — کوتاه.

## تصمیم‌های اصلی
- ...

## چی مونده
- ...

## معماری ساده
- ...
```

## When done

1. Open or point to `docs/brief/index.html` (local file or the project's static host).
2. Tell the human, in ≤6 lines: current phase, how many remaining items matter, and the next command.
3. Do not tick STATUS checkpoints from this skill.
