# M0 — App shell

## Goal (one sentence)

A running Vite + React + Tailwind app with layout, navigation, routing, and a reusable UI
kit — no data, no auth.

## In scope / Out of scope

- **In:** Vite/React/Tailwind bootstrap, **shadcn/ui init with the clean white-dominant
  theme** (`components/ui` primitives: Button, Card, Dialog, Input), app layout
  (header/content), a **collapsible sidebar with nested parent-child navigation** driven
  by `config/pageCatalog.js`, client-side routing, a "Home" page, the "add a page" recipe.
- **Out:** PIN gate (M1), map (M2), any Supabase/data (M3+).

## Dependencies

- **Requires:** [`01-foundation/`](../01-foundation/) complete (tooling + structure agreed).
- **Blocks:** everything after it.

## Security thread — MANDATORY

- Nothing here is an authorization decision — it is layout and routing only.
- No secrets, no `VITE_*` capability gates.

## Code-structure thread — MANDATORY

- Layout in `components/layout/`, primitives in `components/ui/`.
- Router in `App.jsx`; route table in `config/routes.js`; nav in `config/pageCatalog.js`.
- `components/ui/*` stays presentational — no feature or data imports.

## Build notes

- Use a lightweight router (React Router or a small custom switch) — record the choice as
  an ADR.
- Run `npx shadcn@latest init` (base color **neutral**, CSS variables) and set the
  white-dominant tokens per [`../01-foundation/design-system.md`](../01-foundation/design-system.md).
  Build screens from `components/ui/*`, don't hand-roll primitives.
- Icons via `lucide-react`. Charts (when needed later) via **nivo** — see the design system.

### Collapsible sidebar with nested nav

The sidebar is the app's **structural spine — built here in M0, never rebuilt later.** At
this phase it is pure UI: the full nav tree renders, every group/page visible, nothing
gated. It already carries `requires`/`role` fields on nodes, but they are **inert until
M5**. As Supabase lands it becomes session-aware (M3) then role-gated (M5) by changing
only what *feeds* it — not the component. See the **Sidebar lifecycle** table in
[`../01-foundation/code-structure.md`](../01-foundation/code-structure.md).

- Use shadcn's sidebar + collapsible primitives:

  ```bash
  npx shadcn@latest add sidebar collapsible
  ```

- The nav is **data-driven** from `config/pageCatalog.js` — a tree of groups (parents) and
  pages (children). See the `nav` schema in
  [`../01-foundation/code-structure.md`](../01-foundation/code-structure.md).
- Two independent collapse behaviors:
  1. **Rail collapse** — the whole sidebar collapses to an icon rail (toggle in the header).
  2. **Group collapse** — each parent group expands/collapses its children.
- Persist both states in a Zustand store backed by `localStorage`. This is **render-only
  UI state** — never gate a capability on it.
- Any `role`/`requires` field on a nav node is a **render hint only** (M5 rule); the route
  itself is still protected server-side.

```jsx
// components/layout/Sidebar.jsx — renders the nav tree recursively
import { nav } from '../../config/pageCatalog'
function NavTree({ items }) {
  return items.map((item) =>
    item.children ? (
      <CollapsibleGroup key={item.label} label={item.label} icon={item.icon}>
        <NavTree items={item.children} />
      </CollapsibleGroup>
    ) : (
      <NavLink key={item.path} to={item.path} icon={item.icon}>{item.label}</NavLink>
    ),
  )
}
```

## Exit criteria (checklist)

- [ ] `npm run dev` renders the shell (shadcn white-dominant theme) with working nav between ≥2 pages
- [ ] Sidebar collapses to a rail **and** parent groups collapse/expand; state persists across reloads
- [ ] Nav is generated from `config/pageCatalog.js` (nested tree), not hard-coded in JSX
- [ ] Nav nodes carry `requires`/`role` fields already (inert now; wired up in M5) — sidebar won't be rebuilt later
- [ ] `npm run build` succeeds; `npm run lint` and `npm test` green on changed files
- [ ] "Add a page" recipe documented and followed (routes + catalog in sync)
- [ ] No `VITE_*` gate, no secrets
