# Foundation — Security baseline

Written **before** feature code, referenced by every module's *Security thread*. This is
the threat model for a serverless client-side SPA.

## Trust boundary (one diagram, memorize it)

```
[ Browser: React SPA + anon key ]   ← UNTRUSTED. User controls everything here.
                |
                |  HTTPS, Supabase anon key
                v
[ Supabase: Postgres + Auth ]       ← TRUSTED. RLS + SECURITY DEFINER RPCs enforce access.
```

Everything the user can see, edit, or bypass is on the untrusted side. **Authorization
happens only on the trusted side.**

## What is cosmetic (never a security control)

- PIN gates and access codes shipped in the client.
- Roles/grants stored in `sessionStorage`/`localStorage` — used only to decide what to
  *render*.
- Hidden routes, disabled buttons, feature flags from `VITE_*`.

If deleting any of the above would expose data, the data was never protected — the real
control must be an RLS policy or RPC.

## Secrets

- **In the client:** only public values (Supabase URL, anon key, hCaptcha *site* key,
  tile URLs). Everything is `VITE_*` and therefore public.
- **Never in the client:** service-role key, DB password, private API secrets. If a task
  seems to need one client-side, the design is wrong — move it behind an RPC/edge function.
- Commit `.env.example` (no real values); git-ignore `.env`. Rotate any key that lands in
  git history.

## RLS invariants

- Every table with sensitive data has RLS **enabled** and a policy.
- **Zero `anon` policies** after any migration. Guard query (run in the SQL editor):

  ```sql
  select schemaname, tablename, policyname, roles
  from pg_policies
  where 'anon' = any(roles);
  -- Expect: 0 rows.
  ```

- Gate reads on a valid authenticated session, not a bare `auth.uid()`.
- Sensitive writes go through `SECURITY DEFINER` RPCs, not direct table writes from the
  client.

## Data hygiene

- Mock data and fixtures contain **no real PII** — they live in git forever.
- Coarsen/round sensitive values (e.g. GPS) before storing when precision isn't needed.
- Log with `console.warn`/`console.error`; never log tokens, keys, or PII.

## Per-module gate

Every module's Exit Criteria include: *"No `VITE_*` value or client state gates a real
capability."* This baseline is what that line points to.
