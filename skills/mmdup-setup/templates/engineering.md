# Engineering rules

The rules every change in this codebase follows. Builders read this before writing; reviewers check diffs against it. Each rule has a reason, because a rule nobody understands gets worked around.

Keep this file short. Add a rule only after the same mistake has happened twice. Wherever a rule can be enforced by a tool (TypeScript, lint, CI), enforce it there and note it in the last section; prose is the fallback.

## Structure

```
src/
  app/            routes, layouts, route handlers — thin: they call features, they hold no logic
  features/
    <feature>/    everything one feature needs: components, server actions, queries, schema, tests
      index.ts    the feature's public surface; the only file other features may import
  ui/             design-system primitives (Button, Field, Dialog) built from the theme tokens
  lib/            shared infrastructure: db, env, auth, i18n, provider interfaces (ai, sms, payment)
messages/         user-facing copy per locale
```

1. **Dependencies point one way: `app` → `features` → `lib` / `ui`.** Nothing in `lib` or `ui` imports from `features`; no feature imports another feature's internals, only its `index.ts`.
   *Why:* when imports go in every direction, no part can be changed or understood alone.
2. **A feature owns its code.** Code used by one feature lives in that feature's folder. Move it to `lib` or `ui` only when a second feature needs it.
   *Why:* premature "shared" code couples features that have nothing to do with each other.
3. **Routes are thin.** A page or route handler reads input, calls a feature, renders or returns. No queries, no business rules.
   *Why:* logic inside routes cannot be tested or reused without a browser.

## Data and logic

4. **One source of truth per shape.** Define each data shape once as a schema; derive TypeScript types, form validation and API validation from it. Database types come from the ORM schema.
   *Why:* two hand-written copies of the same shape always drift, and the bug shows up at runtime.
5. **Validate at the boundary, trust inside.** Every input entering the system (form, request, URL parameter, webhook, third-party or AI response) is parsed with a schema at the point of entry. Inner code receives typed, valid data and does not re-check it.
   *Why:* scattered checks get forgotten; one checkpoint per entry cannot be skipped.
6. **Business rules live in plain functions, not in components or queries.** A rule such as "a student cannot be marked present twice" is a function that takes data and returns a result, with a unit test.
   *Why:* rules buried in UI or SQL cannot be tested, found, or changed safely.
7. **Database access goes through one layer.** Only a feature's query/mutation functions talk to the ORM. Components and routes call those functions.
   *Why:* one place to add authorisation, caching and indexes; one place to look when a query is slow.
8. **Every mutation checks who is asking.** Authentication and ownership are verified on the server inside the mutation or query, never only in the UI or middleware.
   *Why:* anything the client can call, an attacker can call directly.
9. **External services sit behind an interface in `lib/`.** Callers use `ai.complete(...)`, `sms.send(...)`, `payments.charge(...)`; the provider is chosen in one place.
   *Why:* providers change per market and over time; swapping one must not touch feature code.
10. **Environment variables are read in one module** that validates them at startup and exports typed values. No `process.env` anywhere else.
    *Why:* a missing variable should fail on boot with a clear message, not in production at the first request that needs it.

## Interface

11. **Styles come from tokens.** Colours, type sizes, spacing, radius, shadows, durations and easings are defined once in the theme and used by name. No hex codes, no arbitrary values, no one-off sizes in components.
    *Why:* a brand change becomes one edit, and the interface stays consistent without anyone policing it.
12. **Build screens from `ui/` primitives.** If a pattern appears a second time, it becomes a primitive or a variant of one; it is not copied.
    *Why:* copies diverge; ten slightly different buttons is how interfaces rot.
13. **No user-facing string in code.** All copy goes through the message catalog; layout uses logical properties (start/end), never left/right.
    *Why:* adding a language or direction later must not require touching every component.
14. **Server by default, client when needed.** A component runs on the server unless it needs state, effects or browser APIs; client boundaries are pushed as far down the tree as possible.
    *Why:* less JavaScript shipped, data fetched closer to the database.
15. **Every screen handles loading, empty and error.** These states are part of the feature, not a later polish task.
    *Why:* they are what users on slow connections and new accounts actually see.

## Code

16. **Reuse before writing.** Search the codebase, the standard library and the platform first. A new dependency needs a reason written in the issue.
    *Why:* duplicated logic is the most common defect in agent-written code, and every dependency is a liability.
17. **Names say what a thing is in the domain's language** (see `CONTEXT.md`). One concept, one name, everywhere. Files are named after what they export.
    *Why:* consistent names make the code searchable by people and agents alike.
18. **Small, deep modules.** A module exposes a small interface and hides the work behind it. Prefer one function that does the job over five that must be called in the right order.
    *Why:* callers should not need to know how something works to use it correctly.
19. **Errors are handled in one pattern.** Expected failures (validation, not found, not allowed) are returned as typed results and shown to the user; unexpected ones are thrown, logged with context and reported. Never swallow an error.
    *Why:* silent failures are the hardest bugs to find, and inconsistent handling leaks internals.
20. **TypeScript is strict and honest.** No `any`, no non-null `!` and no `as` casts to silence the compiler; fix the type or parse the value.
    *Why:* every cast is a place where the compiler has been told to stop helping.
21. **Behaviour comes with a test that would fail without it.** Test through public interfaces; do not test implementation details.
    *Why:* tests tied to internals break on every refactor and protect nothing.
22. **Delete, do not comment out.** No dead code, no unused exports, no leftover debugging. Comments explain why, not what.
    *Why:* dead code is read, maintained and misunderstood like live code.

## Where a rule applies

Rules are followed while the code is written. A gate only reports what was missed.

- **Public pages** (a stranger can open them): one title, one h1, server-rendered text, `lang` and `dir`, a canonical URL, real links, and share metadata when the page is meant to be shared. Write these into the page while building. The SEO gate (SEOmator + checklist) only reports what was missed.
- **Key screens performance:** stay inside the budgets in the performance gate (LCP, INP, CLS, first-load JS). Measure with Lighthouse CI at the gate; do not wait for the gate to discover an obviously heavy client bundle.
- **`/design-lab` and logged-in screens:** `noindex`. The public-page rules do not apply. Brand, copy, RTL, and motion still do.
- **Every screen, including the prototype:** tokens, the motion section of `docs/brand.md`, and logical CSS properties.
- **Security:** authorisation and validation are written into the mutation (rule 8). Scanners run later, and only against this project's own URL.
- **Codebase map:** Graphify is created the first time source files exist, during build, then refreshed on commit. Discovery and spec have no source files, so they do not run it.

## Enforced by tools

Fill this in during the spec phase; each line removes a rule from the list reviewers must check by hand.

| Rule | Enforced by |
|---|---|
| 1 (import direction) | <lint boundaries rule> |
| 10 (env access) | <lint: no process.env outside lib/env> |
| 11 (tokens only) | <lint: no arbitrary values / hex> |
| 13 (no literal strings) | <lint rule> |
| 20 (strict types) | `tsconfig` strict + lint no-explicit-any |
| 22 (dead code) | <unused files/exports check in CI> |
| duplicates | <copy-paste detector in CI> |
