# Principles — the golden rules

These override convenience, deadlines, and any clever shortcut. If a change violates one
of these, the change is wrong.

## 1. The client is untrusted

The shipped bundle runs in a browser the user fully controls. Therefore:

- **PIN gates, `sessionStorage`/`localStorage` roles, hidden routes, and disabled buttons
  are cosmetic.** They improve UX; they are *not* security.
- **Every real capability is enforced server-side** by Supabase Row-Level Security (RLS)
  or a `SECURITY DEFINER` RPC. If removing the client-side check would expose data, the
  check was never the real control — fix the server side.

## 2. `VITE_*` environment variables are public

Vite inlines every `VITE_*` value into the production bundle. They are readable by anyone.

- Safe to expose: Supabase URL, Supabase **anon** key, hCaptcha *site* key, map tile URLs.
- **Never** put a service-role key, DB password, or private API secret in a `VITE_*` var.
- **Never** gate a real capability on a `VITE_*` value (e.g. a "PIN access key").

## 3. RLS-first

- Write the **RLS policy before** the query that depends on it.
- A new migration must leave **zero `anon` policies**. After each migration, run the guard
  (see [`../01-foundation/security-baseline.md`](../01-foundation/security-baseline.md)).
- Gate reads on an authenticated, valid session — not a bare `auth.uid()` that any signed
  token satisfies.

## 4. One canonical doc per topic

- Update the living doc in place. Do not spawn `architecture_v2.md`.
- Record real decisions as ADRs in [`../decisions/`](../decisions/) (append-only).
- When a doc is superseded, archive it — don't leave a stale doc in a live folder.

## 5. Phase gates are real

- Build modules in order. Do not open a module before the previous module's **Exit
  Criteria** all pass.
- The data-access **seam** (`src/data/*`) exists from the first UI module so the Supabase
  swap later is a drop-in, not a rewrite.

## 6. Keep naming layers straight

Product name vs repo codename vs module names are different things. See
[`glossary.md`](glossary.md). Don't blur them in code, docs, or commits.
