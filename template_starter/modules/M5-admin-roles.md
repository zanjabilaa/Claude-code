# M5 — Admin & roles

## Goal (one sentence)

Role-aware UI and privileged operations — where roles decide only what to *render*, and
every privileged action is enforced by RLS or a `SECURITY DEFINER` RPC.

## In scope / Out of scope

- **In:** roles/grants model, **the sidebar's `requires`/`role` fields go live** (nav
  filters by the session's role — render hint only), admin screens, writes via
  `SECURITY DEFINER` RPCs, audit of policies.
- **Out:** anything not yet needed — keep scope tight; add modules as features grow.

## Dependencies

- **Requires:** M3, M4.
- **Blocks:** future feature modules that need role gating.

## Security thread — MANDATORY

- **Roles in the client are render hints only.** A user can set `role=admin` in
  `sessionStorage`; that must grant *nothing*. The server decides.
- Privileged writes go through `SECURITY DEFINER` RPCs that check the caller's real role
  server-side — not direct table writes from the client.
- RLS policies reference the authenticated user's actual role/claims, verified in the DB.
- Re-run the anon-policy guard after every migration (expect **0 rows**).
- Test the bypass: tamper with client-side role state and confirm the server still refuses.

## Code-structure thread — MANDATORY

- Role/grant state in one store; a `useRole()` / `<RequireRole>` helper for *rendering*.
- RPC wrappers live in `data/*` alongside other data functions.

## Build notes

```sql
-- Example: privileged write via SECURITY DEFINER RPC
create or replace function public.deactivate_site(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.caller_is_admin() then      -- server-side role check
    raise exception 'not authorized';
  end if;
  update public.sites set active = false where id = p_id;
end;
$$;
```

```js
// client — cannot bypass the server-side check
await supabase.rpc('deactivate_site', { p_id: id })
```

Rendering gate (cosmetic only):

```jsx
<RequireRole role="admin"><AdminPanel /></RequireRole>
```

### Sidebar becomes a role-gated feature

The M0 sidebar's inert `requires` fields now filter the nav by the session's role — the
completion of the sidebar lifecycle. This only hides links; the routes and data behind
them are still protected server-side.

```jsx
// filter the SAME nav tree from pageCatalog — render hint only
const visible = filterNav(nav, (node) => !node.requires || hasRole(node.requires))
```

Verify the gate is cosmetic: unhide a link by tampering with client role state and confirm
the route/RPC still refuses. A hidden link is convenience; RLS/RPC is the control.

## Exit criteria (checklist)

- [ ] Sidebar `requires`/`role` filtering works off the session role; tampering with client role state grants no real access
- [ ] All privileged writes go through `SECURITY DEFINER` RPCs with server-side checks
- [ ] Anon-policy guard returns 0 rows; policies audited
- [ ] Bypass test performed and documented in `security/posture.md`
- [ ] `npm run lint` / `npm test` green on changed files; ADR for the roles model
