# M6 — Linked share page (share-by-link)

## Goal (one sentence)

A public, read-only view reachable via a shareable link (`/share/:token`) — accessible
without logging in — that exposes **only** the resource the link points to, safely, with
expiry and revocation.

## In scope / Out of scope

- **In:** a `shares` table (token + target + expiry + revoked), a `SECURITY DEFINER` RPC
  that resolves a token to a minimal payload, a public `/share/:token` route (outside the
  auth/PIN gate), a "Create share link" action in the app, expiry + revoke.
- **Out:** collaborative editing on the share page, per-viewer accounts, anything beyond
  read-only of one resource.

## Dependencies

- **Requires:** M3 (Supabase + RLS), M4 (real data), M5 (roles — only authorized users can
  mint links).
- **Blocks:** nothing.

## Security thread — MANDATORY — read carefully

A share link is a **bearer capability**: whoever holds the URL can view it. This is the
one place an *unauthenticated* visitor reads data, so it must be built without weakening
the rest of the system.

- **Do NOT add a broad `anon` policy to data tables.** The "zero `anon` policies on data
  tables" invariant stays intact. Instead, expose exactly one `SECURITY DEFINER` RPC that
  takes a token, validates it server-side, and returns only the minimal fields. That RPC
  is the sole anon-reachable surface.
- **Tokens must be high-entropy and unguessable** (≥128 bits, generated in Postgres, not
  the client). Treat them like passwords: never log them, never index them in analytics.
- **Every link is expirable and revocable.** `expires_at` enforced in the RPC; `revoked`
  flag checked on every resolve.
- **Minimize exposure.** Return only the fields the shared view needs; strip/ coarsen PII.
  A share of "site location" should not leak owner emails, internal IDs, etc.
- **Rate-limit / bot-guard** the resolve endpoint (e.g. hCaptcha on the share page or an
  RPC-side attempt counter) so tokens can't be brute-forced.
- **Log access** (who-less, since anon): timestamp + share id, for revocation auditing.
- The `/share/:token` route renders **outside** the PIN gate (M1) and outside the
  authenticated app — but it shows only what the RPC returns.

## Code-structure thread — MANDATORY

- Route registered as public in `config/routes.js` (flagged `public: true`); it bypasses
  the `RequirePin` / auth wrapper.
- Share page in `features/share/pages/SharePage.jsx`; resolve call in `data/shares.js`.
- Mint-link action lives with the resource's feature, calling `data/shares.js`.

## Build notes

### Schema + RLS (migration)

```sql
-- 00NN_shares.sql
create table public.shares (
  id          uuid primary key default gen_random_uuid(),
  token       text not null unique default encode(gen_random_bytes(24), 'base64url'),
  resource    text not null,              -- e.g. 'site'
  resource_id uuid not null,
  expires_at  timestamptz,
  revoked     boolean not null default false,
  created_by  uuid not null default auth.uid(),
  created_at  timestamptz not null default now()
);
alter table public.shares enable row level security;

-- Only authenticated creators manage their own links. NO anon policy here.
create policy "owners manage their shares"
  on public.shares for all
  to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());
```

### The resolve RPC — the only anon-reachable surface

```sql
create or replace function public.resolve_share(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare s public.shares; result jsonb;
begin
  select * into s from public.shares where token = p_token;
  if not found or s.revoked or (s.expires_at is not null and s.expires_at < now()) then
    raise exception 'invalid or expired share';
  end if;

  -- Return ONLY the minimal, non-sensitive fields for the target resource.
  if s.resource = 'site' then
    select jsonb_build_object('name', name, 'lat', lat, 'lng', lng)
      into result from public.sites where id = s.resource_id;
  else
    raise exception 'unsupported resource';
  end if;

  return result;
end;
$$;

revoke all on function public.resolve_share(text) from public;
grant execute on function public.resolve_share(text) to anon, authenticated;
```

> `SECURITY DEFINER` lets the RPC read `sites` without `sites` having any `anon` policy —
> so the anon-policy guard still returns **0 rows** on data tables.

### Client

```js
// src/data/shares.js
import { supabase } from '../config/supabaseClient'

export async function resolveShare(token) {
  const { data, error } = await supabase.rpc('resolve_share', { p_token: token })
  if (error) throw error
  return data
}

// minting a link (authorized users only; RLS enforces created_by)
export async function createShare(resource, resourceId, expiresAt) {
  const { data, error } = await supabase
    .from('shares')
    .insert({ resource, resource_id: resourceId, expires_at: expiresAt })
    .select('token')
    .single()
  if (error) throw error
  return `${window.location.origin}/share/${data.token}`
}
```

```jsx
// features/share/pages/SharePage.jsx — public route, no auth required
export default function SharePage() {
  const { token } = useParams()
  const [state, setState] = useState({ loading: true })
  useEffect(() => {
    resolveShare(token)
      .then((data) => setState({ loading: false, data }))
      .catch(() => setState({ loading: false, error: 'This link is invalid or has expired.' }))
  }, [token])
  // render read-only view or the error — never the full app chrome
}
```

## Exit criteria (checklist)

- [ ] `/share/:token` renders read-only **while signed out**; invalid/expired/revoked → clean error
- [ ] Data reaches the page **only** via `resolve_share` RPC; anon-policy guard still returns 0 rows on data tables
- [ ] Tokens are server-generated, high-entropy, unique; never logged
- [ ] Links honor `expires_at` and `revoked`; only authorized users can mint links (RLS)
- [ ] Share payload contains only intended fields — no incidental PII
- [ ] Resolve endpoint is rate-limited / bot-guarded; `security/posture.md` updated with this surface
- [ ] `npm run lint` / `npm test` green on changed files; ADR recorded for the share-link design
