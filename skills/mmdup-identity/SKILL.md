---
name: mmdup-identity
description: Phase 1. Turn the approved product doc into a brand and visual identity (docs/brand.md), prototyped in code and approved in the browser.
disable-model-invocation: true
---

# Phase 1 — Identity

Requires: checkpoint 0 ticked. Output: `docs/brand.md` plus approved prototype screens, built in code. No external design tool is needed; the human judges real screens in a real browser.

The prototype shows brand, copy, and motion. It is not an SEO task: `/design-lab` is excluded from indexing and from the SEO gate. Motion still applies here.

A component shelf is available, never required. The shelf is React Bits (reactbits.dev) and shadcnblocks (shadcnblocks.com). Each block brings its own libraries: React Bits often pulls Motion, GSAP, or Three for that one component; shadcnblocks sits on shadcn/ui, Radix, and Tailwind. Copy the chosen block into the project and theme it with this product's tokens. The point is token cost: the agent ships a known component instead of writing it. Do not add either whole catalog as a dependency, and do not copy one where a `ui/` primitive already does the job.

Using the shelf is a choice the human reviews, per screen. Building the component ourselves is a normal result when the approved direction does not fit a library block. Record that choice in the issue.

Weight is a separate decision, also recorded. Use the block when its JavaScript fits the page budget. Skip it, or write a smaller version, when one effect pulls in a heavy runtime for a small moment. On a key screen the issue stays `needs-eyes`.

1. Read `docs/product.md` (user, positioning) and the Market section of `docs/stack.md` (languages, direction).
2. **Personality.** Ask the human, one at a time: three adjectives, what the brand must never feel like, and two existing products whose feel is close. Write to `docs/brand.md`.
3. **Name check** (only if `STATUS.md` lists the product name as provisional). Offer to explore names: propose 8–10 candidates that fit the personality and are easy to say and spell in the launch language and in Latin script; for the human's shortlist, search for existing products and trademarks with that name and check whether a sensible domain appears free. Report what you found and what you could not verify. The human picks or keeps the current name; record it and clear the open decision.
4. **Three directions.** Propose three distinct directions, each as: palette (hex), type pairing that supports the product's scripts, shape language, motion attitude, and one sentence on who it would appeal to. Make them different from each other, not three shades of one idea.
5. **Prototype in code.** Build a throwaway route (for example `/design-lab`, excluded from production and from indexing) that renders the 2–3 key screens — usually first-run, the core loop, and one data-heavy screen — with static sample content, switchable between the three directions. Use the real stack and real fonts. Use Matt Pocock's `prototype` skill if present. Start the app and give the human the URL; check it yourself at 375px and desktop width first.
6. The human picks a direction or mixes. Iterate in the prototype until they approve what they see. Then fill the token tables in `docs/brand.md` from the approved prototype and state the body-text contrast ratio (WCAG AA).
7. Spawn the `copywriter` agent in define mode for the voice section of `docs/brand.md` and the key-screen copy. Put that copy into the prototype and show the human; adjust until it sounds right to them.
8. Spawn the `product-manager` agent in experience-review mode on the running prototype: are these the right screens for the core loop and the riskiest assumptions? Its findings can change the design, so run it before polishing. Then spawn the `ux-reviewer` agent on the running prototype and `docs/brand.md`. For motion-heavy products also spawn `motion-specialist` to write the Motion section. Present findings; resolve each.
9. Save screenshots of the approved screens under `docs/design/`. Keep the token definitions (theme file) for the real build; the prototype route itself is disposable and is removed in phase 3.

## Checkpoint

Show the final tokens and the approved screenshots. On approval, tick "1 Identity" in `STATUS.md` and add a Log line. Then stop.
