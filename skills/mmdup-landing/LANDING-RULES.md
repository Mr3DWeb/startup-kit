# Landing hard rules

Load only during Direction and Build. Brief and Copy do not need this file.

## First viewport

One composition, not a dashboard. Brand is a hero-level signal (not only nav text). After removing the nav, the first viewport must still belong to this product.

Usually only: brand, one headline, one short supporting sentence, one CTA group, one dominant full-bleed image or visual plane. No stats strip, schedule, address block, promo collage, or secondary marketing in the first viewport.

- Full-bleed hero by default. No inset hero cards, side-panel heroes, or floating media blocks unless `docs/brand.md` already requires them.
- No overlays on hero media: no badges, chips, stickers, or detached labels on top of the image.
- No cards in the hero. Cards elsewhere only when they wrap a real user interaction.

## Sections

One job per section: one headline, usually one short supporting sentence. Cut clutter (pill clusters, icon rows, boxed promos).

## Type and colour

Expressive, purposeful type — not Inter / Roboto / Arial / system as the brand face. Prefer one family or two clearly distinct ones. Set CSS variables for the palette.

Avoid default AI looks unless the brief demands one: purple-on-white / purple-indigo gradients; warm cream (~#F4F1EA) with terracotta accent; broadsheet hairline / zero-radius newspaper columns; SaaS identical rounded cards with soft grey shadows; tracked ALL-CAPS eyebrows on every heading; dark mode as the unprompted default.

## Motion

Ship 2–3 intentional motions that create presence or hierarchy. Prefer one orchestrated load or reveal over fade-and-slide on every section. Respect `prefers-reduced-motion`. Follow the Motion section of `docs/brand.md` when it exists; otherwise spawn `motion-specialist` define mode before coding motion.

Horizontal motion mirrors in RTL.

## Copy on the page

Approved copy from `docs/marketing/landing.md` only. No invented testimonials, user counts, or guarantees. CTAs name the result in the product language. All user-facing strings go through the project's message catalog when one exists (`docs/engineering.md`).

## Public page (write while building)

One `title`, one `h1`, server-rendered primary text, correct `lang` / `dir`, canonical URL, real links, share metadata. First-load JS budget for a normal landing: ≤ 200 kB gzipped unless 3D is justified in the issue. Measure on a production build, never `pnpm dev`.
