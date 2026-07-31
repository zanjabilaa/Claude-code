# M4 — Real data (swap mocks → live queries)

## Goal (one sentence)

Replace the `src/data/*` mock implementations with live Supabase queries — **without
changing any UI** — every read gated by RLS.

## In scope / Out of scope

- **In:** rewrite each `data/*` function body to query Supabase (same signatures),
  loading/error states, the map (M2) now showing real rows, migrations for each table.
- **Out:** role-based visibility and admin writes (M5).

## Dependencies

- **Requires:** M2 (data seam), M3 (client + RLS pattern).
- **Blocks:** M5.

## Security thread — MANDATORY

- Every newly queried table has RLS enabled + a policy; run the anon-policy guard after
  each migration (expect **0 rows**).
- Confirm the UI shows *nothing* when signed out — if data leaks to an unauthenticated
  session, a policy is too permissive.
- Real coordinates/PII now live server-side under RLS; coarsen where full precision isn't
  needed. Never log rows.

## Code-structure thread — MANDATORY

- Only `data/*` changes. If a component needs editing to swap data, the seam was leaking —
  fix the seam, not the component.
- Keep the same function names/return shapes the mocks used.

## Build notes

The swap, per the code-structure seam:

```js
// src/data/sites.js  (M4 — was mock in M2)
import { supabase } from '../config/supabaseClient'

export async function listSites() {
  const { data, error } = await supabase
    .from('sites')
    .select('id, name, lat, lng')
  if (error) throw error
  return data
}
```

`MapView` from M2 is untouched — it still calls `listSites()`.

Add loading/error handling at the call site (or a shared `useAsync` hook) so the map and
lists degrade gracefully.

## Exit criteria (checklist)

- [ ] All targeted features read live data via `data/*`; no mock remains in shipped paths
- [ ] UI code unchanged by the swap (seam held)
- [ ] Signed-out state exposes no protected data
- [ ] Every queried table: RLS on, guard returns 0 anon rows
- [ ] Loading/error states handled; `npm run lint` / `npm test` green on changed files
