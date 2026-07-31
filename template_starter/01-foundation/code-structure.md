# Foundation — Code structure

Decide this before feature code so agents place files consistently and the Supabase swap
(M3→M4) is a drop-in.

## Folder layout

```
src/
  main.jsx                 # entry
  App.jsx                  # root + router
  index.css                # Tailwind entry

  config/
    supabaseClient.js      # THE single Supabase client (added in M3)
    routes.js              # route table
    pageCatalog.js         # nav / page registry

  components/               # reusable, presentational
    ui/                     # shadcn/ui primitives (copied in) — no domain logic
    layout/                 # shell, nav, sidebar
    map/                    # Leaflet map + layer controls (M2)
    charts/                 # nivo chart wrappers + shared nivoTheme.js

  features/                 # one folder per module/domain
    <feature>/
      pages/                # route-level screens
      components/           # feature-scoped components
      hooks/                # feature-scoped hooks
      store.js              # zustand store for this feature

  data/                     # THE data seam — see below
    <feature>.js            # exports async functions returning plain data

  lib/                      # framework-agnostic helpers (format, geo, etc.)
  hooks/                    # shared hooks
```

## The data seam (`src/data/*`) — the most important rule here

UI **never** talks to Supabase (or fetch) directly. It calls a function in `src/data/`:

```js
// src/data/sites.js  — M2 version returns mock data
export async function listSites() {
  return MOCK_SITES // no network, no PII
}
```

In M4 the *same* function body becomes a Supabase query — **the UI does not change**:

```js
// src/data/sites.js  — M4 version, same signature
import { supabase } from '../config/supabaseClient'
export async function listSites() {
  const { data, error } = await supabase.from('sites').select('*')
  if (error) throw error
  return data
}
```

This is what makes "FE-first, backend later" safe instead of a rewrite.

## UI kit & charts

- `components/ui/*` are **shadcn/ui** components (clean white-dominant theme), kept as they
  are generated so future `shadcn` updates apply cleanly. See
  [`design-system.md`](design-system.md).
- **All charts use nivo.** Wrap them in `components/charts/*` and pass the shared
  `nivoTheme` — never introduce a second charting library, never hard-code chart colors.

## Import rules

- `components/ui/*` may not import from `features/*` or `data/*` (pure presentational).
- `components/charts/*` take data as props from a `data/*`-fed caller — no fetch inside a chart.
- `features/*` may not import another feature's internals — share via `components/` or
  `lib/`.
- Only `src/config/supabaseClient.js` creates a Supabase client. Everything else imports it.
- No secrets in source. No `console.log` (use `console.warn`/`console.error`).

## Naming

- Components `PascalCase.jsx`; hooks `useThing.js`; data modules `noun.js`.
- One component per file. Co-locate a component's test as `Thing.test.jsx`.

## Navigation tree (`config/pageCatalog.js`)

The collapsible sidebar (M0) is **data-driven** from a nav tree: parent **groups** hold
child **pages**, nested as deep as needed. The sidebar renders this recursively — no
hand-coded nav JSX.

```js
// config/pageCatalog.js
export const nav = [
  {
    type: 'group', label: 'Operations', icon: 'Boxes',
    children: [
      { type: 'page', label: 'Dashboard', path: '/',    icon: 'LayoutDashboard' },
      { type: 'page', label: 'Map',       path: '/map', icon: 'Map' },
    ],
  },
  {
    type: 'group', label: 'Admin', icon: 'Shield', requires: 'admin', // render hint only
    children: [
      { type: 'page', label: 'Users', path: '/admin/users', icon: 'Users' },
    ],
  },
]
```

- `requires`/`role` on a node is a **render hint only** — the route is still protected
  server-side (M5). Hiding a link is not access control.
- Sidebar collapse state (rail + per-group open/closed) lives in a Zustand store persisted
  to `localStorage` — render-only UI state.

### Sidebar lifecycle — one component, progressively gated

The sidebar is the app's **structural spine from M0** and is never rebuilt. The *same*
`nav` tree + `Sidebar` component gets richer **inputs** as the backend lands — enforcement
always stays server-side.

| Phase | What the sidebar is | What drives visibility | Enforcement |
|---|---|---|---|
| **M0** | Core UI structure — full nav tree, all groups/pages visible | static `pageCatalog.nav` | none (structure only) |
| **M1** | Same, behind the PIN curtain | PIN unlock (render-only) | none — cosmetic |
| **M3** | **Session-aware**: renders only for an authenticated session; reflects the signed-in user | Supabase session | routes gated by RLS server-side |
| **M5** | **Role-gated feature**: `requires`/`role` on a node now filters what renders | session role claims (render hint) | RLS + `SECURITY DEFINER` RPC — the real gate |

Rule that never changes: **filtering nav items is a render hint, never access control.** A
hidden link and a protected route are independent — the route stays protected server-side
even if the link is shown. Build the tree once in M0 with `requires` fields already
present (inert until M5); later phases only change what feeds the filter, not the
component.

## Adding a page (keep registries in sync)

A new route touches the router (`App.jsx`), `config/routes.js`, and the `nav` tree in
`config/pageCatalog.js` (add a child under the right group). Keep them in sync in the same
change until a router refactor consolidates them.
