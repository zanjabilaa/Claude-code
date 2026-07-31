# 00 — Context (read me first)

This folder is the **context model**: the small set of documents everyone (human or AI
agent) reads *before* touching code. If a fact matters to how the app is built, it lives
here or is linked from here.

## Read in this order

1. [`README.md`](README.md) — this file.
2. [`principles.md`](principles.md) — the golden rules. Non-negotiable.
3. [`glossary.md`](glossary.md) — naming layers (product vs codename vs module).
4. Then [`../01-foundation/`](../01-foundation/), then [`../modules/`](../modules/).

## What the app is

<!-- FILL THIS IN for your project. Keep it to a paragraph. -->
A **client-side React single-page app** that talks **directly to Supabase** using the
public anon key. **There is no application server.** This shapes everything:

- The browser is a hostile environment. Anything shipped to it is readable and editable
  by the user. Authorization therefore **cannot** live in the client.
- All trust lives in Postgres: **Row-Level Security (RLS)** policies and
  `SECURITY DEFINER` RPCs are the real security boundary.

## How AI agents should behave in this repo

- **Start here, then read the relevant module brief** before writing code.
- Treat [`principles.md`](principles.md) as hard constraints, not suggestions.
- Respect **phase gates**: do not build a module whose dependencies are unmet.
- Keep docs in sync in the *same* change — update the module brief and
  [`../security/posture.md`](../security/posture.md) when a boundary moves.
- One canonical doc per topic. Never create `foo_v2.md`; update `foo.md` and, if it's a
  decision, add an ADR.

## Where truth lives

| Need | Read |
|---|---|
| The rules | [`principles.md`](principles.md) |
| Naming | [`glossary.md`](glossary.md) |
| Folder layout & conventions | [`../01-foundation/code-structure.md`](../01-foundation/code-structure.md) |
| Tooling & scripts | [`../01-foundation/tooling.md`](../01-foundation/tooling.md) |
| Theme (shadcn) & charts (nivo) | [`../01-foundation/design-system.md`](../01-foundation/design-system.md) |
| Threat model | [`../01-foundation/security-baseline.md`](../01-foundation/security-baseline.md) |
| What's enforced / open | [`../security/posture.md`](../security/posture.md) |
| Decisions | [`../decisions/`](../decisions/) |
