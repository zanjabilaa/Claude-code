# Starter Kit — Client-Side React SPA + Supabase

> **What this is.** A phase-gated starter for building a client-side React SPA that
> talks directly to Supabase (no application server). It is meant to be **copied into a
> fresh repo and handed to a team to "vibe-code"** — each phase is both a *brief* for
> humans/AI agents **and** an *acceptance checklist* that must pass before the next
> phase unlocks.
>
> Security and code-structure are **cross-cutting threads present in every module** —
> not a hardening phase you never reach.

## How to use this kit

1. Copy the whole `template_starter/` folder into a new repo (rename to `docs/` or keep
   `adocs/`).
2. Read the folders **in order** — they are numbered on purpose.
3. Work module-by-module (`modules/M0` → `M5`). **Do not start a module until the
   previous one's Exit Criteria are all checked.**
4. Every real decision becomes an ADR in [`decisions/`](decisions/). Every security fact
   goes in the living [`security/posture.md`](security/posture.md).
5. When you add a new module, copy [`MODULE_TEMPLATE.md`](MODULE_TEMPLATE.md).

## Reading order

| # | Folder / file | Purpose |
|---|---|---|
| 0 | [`00-context/README.md`](00-context/README.md) | Read-me-first. What the app is, the golden rules, how agents should behave. |
| 1 | [`01-foundation/`](01-foundation/) | Tooling, code structure, and the security baseline — set up **before** feature code. |
| 2 | [`modules/`](modules/) | The build itself, phase by phase (M0 shell → M5 admin/roles). |
| — | [`decisions/`](decisions/) | ADRs — one per real architectural/security decision. |
| — | [`security/posture.md`](security/posture.md) | Living tracker of what is enforced and what is open. |

## The stack (what "vibe-coding" targets)

| Layer | Choice | Notes |
|---|---|---|
| Build tool | **Vite 5** | `npm run dev` / `build` / `preview` |
| UI | **React 18 + JSX** | Function components + hooks only |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` | No PostCSS config needed |
| UI kit / theme | **shadcn/ui — clean white-dominant theme** | Neutral base, copied into `components/ui/` — see [design-system](01-foundation/design-system.md) |
| Charts | **nivo** (nivo.rocks) | The one charting library — see [design-system](01-foundation/design-system.md) |
| Icons | **lucide-react** | |
| State | **Zustand** | Small stores, no Redux |
| Map | **Leaflet + react-leaflet** | With layer selection — see [M2](modules/M2-map-leaflet.md) |
| Backend | **Supabase** (Postgres + Auth + RLS) | Client-side anon key; **no app server** |
| Quality | ESLint (+`eslint-plugin-security`), Prettier, Vitest, Husky | Gated on changed files |
| Errors | Sentry (optional) | |

## The golden rules (full text in [`00-context/principles.md`](00-context/principles.md))

1. **The client is untrusted.** PINs, `sessionStorage` roles, and UI gates are
   *cosmetic*. Every real capability is enforced server-side by Supabase **RLS** or a
   `SECURITY DEFINER` RPC.
2. **`VITE_*` env vars are public** — they are baked into the shipped bundle. Never gate a
   real capability on one.
3. **RLS-first.** Write the row-level-security policy *before* the query that needs it.
   A new migration must leave **zero `anon` policies**.
4. **One canonical doc per topic.** Update the living doc; record decisions as ADRs.
5. **Phase gates are real.** Don't open a module before the previous Exit Criteria pass.

## Build phases at a glance

| Phase | Module | Proves |
|---|---|---|
| Foundation | [`01-foundation/`](01-foundation/) | Tooling + threat model exist before line 1 of feature code |
| M0 | [Shell](modules/M0-shell.md) | Routing, layout, **collapsible nested sidebar**, design system, "add a page" recipe |
| M1 | [PIN access](modules/M1-pin-access.md) | A client gate **honestly labeled UX-only**, never security |
| M2 | [Map (Leaflet)](modules/M2-map-leaflet.md) | Map + layer selection, reading through a **mock data seam** |
| M3 | [Supabase core](modules/M3-supabase-core.md) | Client + auth + **RLS-first** data layer |
| M4 | [Real data](modules/M4-real-data.md) | Swap mocks → live queries, zero `anon` policies |
| M5 | [Admin & roles](modules/M5-admin-roles.md) | Roles are render hints; enforcement is `SECURITY DEFINER` RPCs |
| M6 | [Linked share page](modules/M6-share-links.md) | Public share-by-link view via a token-validating RPC — zero anon policies on data tables |
