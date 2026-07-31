# Security posture (living tracker)

The single current-state view of what is enforced and what is open. Update it in the same
change that moves a boundary. Dates are absolute.

## Trust model

Client SPA + anon key = **untrusted**. Supabase Postgres (RLS + `SECURITY DEFINER` RPCs)
= **trusted**. See [`../01-foundation/security-baseline.md`](../01-foundation/security-baseline.md).

## Enforced controls

| # | Control | Where | Since |
|---|---|---|---|
| E1 | RLS enabled on all sensitive tables | migrations | M3 |
| E2 | Zero `anon` policies (guarded each migration) | pg_policies check | M3 |
| E3 | Privileged writes via `SECURITY DEFINER` RPC | migrations | M5 |
| E4 | Only public keys in the client bundle | build | M0 |
| E5 | Public share links resolve via token-validating `SECURITY DEFINER` RPC (no anon table policy) | migrations | M6 |

## Open items

| # | Item | Severity | Owner | Notes |
|---|---|---|---|---|
| S1 | <describe> | High/Med/Low | <who> | <status> |

## Recurring checks

- [ ] Anon-policy guard returns 0 rows after every migration.
- [ ] Signed-out session exposes no protected data.
- [ ] No `VITE_*` value gates a real capability.
- [ ] No secrets or PII in git history / logs.
- [ ] Keyed map tile providers are domain-restricted.
- [ ] Share links: tokens high-entropy, expiry/revoke honored, resolve RPC rate-limited, payload free of incidental PII.
