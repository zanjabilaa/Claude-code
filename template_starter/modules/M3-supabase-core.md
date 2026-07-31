# M3 — Supabase core (client + auth + RLS-first)

## Goal (one sentence)

Introduce Supabase: a single client, real authentication, and the **RLS-first** data
pattern — with at least one table fully locked down before any query uses it.

## In scope / Out of scope

- **In:** `config/supabaseClient.js` (single client), Supabase Auth sign-in/out + session
  handling, first table + RLS policies, the anon-policy guard, **making the M0 sidebar
  session-aware** (renders for an authenticated session; reflects the signed-in user),
  replacing the M1 PIN curtain with real auth (or keeping it as prototype-only — decide
  via ADR).
- **Out:** migrating all features' data (that is M4), roles/admin (M5).

## Dependencies

- **Requires:** M0; M2's data seam in place.
- **Blocks:** M4, M5.

## Security thread — MANDATORY

- **RLS-first:** enable RLS and write the policy **before** the query that reads the table.
- After every migration, run the guard and expect **0 rows**:

  ```sql
  select tablename, policyname, roles from pg_policies where 'anon' = any(roles);
  ```

- Gate reads on a valid authenticated session, not bare `auth.uid()`.
- Only the anon key is in the client. Service-role key never leaves the server side /
  Supabase dashboard.
- Replace any M1 assumption that the PIN protected data — it never did; RLS does now.

## Code-structure thread — MANDATORY

- Exactly one client, in `config/supabaseClient.js`; everything imports it.
- Data-access functions stay in `src/data/*` — same signatures as the M2 mocks.
- Auth state in one place (a Zustand store or context); UI reads it for rendering only.

## Build notes

```bash
npm install @supabase/supabase-js
```

```js
// src/config/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)
```

### Sidebar becomes session-aware

Don't rebuild the M0 sidebar — feed it the session. The app shell (with its nav) renders
only for an authenticated session; the sign-in screen shows otherwise. Route visibility
still isn't security — RLS is — but the nav now reflects who's signed in.

```jsx
function AppShell({ children }) {
  const { session } = useAuth()          // Supabase session store
  if (!session) return <SignIn />
  return <SidebarLayout>{children}</SidebarLayout>   // same Sidebar from M0
}
```

### Migrations workflow

- Keep numbered SQL migrations in a `migrations/` folder, applied in order (via the
  Supabase SQL editor or CLI). This folder is the **source of truth for schema + RLS**.
- Each migration that adds a table also adds its RLS policies in the same file.

Example first migration:

```sql
-- 0001_sites.sql
create table public.sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lat double precision not null,
  lng double precision not null
);
alter table public.sites enable row level security;

create policy "sites are readable by authenticated users"
  on public.sites for select
  to authenticated
  using (true);
-- NOTE: no policy granted to `anon`. Guard must return 0 rows.
```

## Exit criteria (checklist)

- [ ] Single Supabase client in `config/`; sign-in/out works; session persists
- [ ] Sidebar/app shell renders only for an authenticated session (same M0 component, session-fed)
- [ ] First table has RLS enabled + policy; anon-policy guard returns **0 rows**
- [ ] Migrations are numbered and applied in order
- [ ] No secret beyond the anon key in the client
- [ ] `npm run lint` / `npm test` green on changed files; ADR recorded for auth decision
