# 0001 — Record architecture decisions

- **Status:** Accepted
- **Date:** YYYY-MM-DD
- **Deciders:** <team>

## Context

We are building a client-side React SPA on Supabase with no application server, handed off
between people and AI agents. Decisions get lost in chat and commits; agents re-litigate
settled choices.

## Decision

We keep lightweight ADRs in `decisions/`, one file per real decision, append-only. Living
docs and module briefs link to the relevant ADR instead of restating rationale.

## Consequences

- Every non-obvious "why" has a durable home; onboarding and agent context improve.
- Small ongoing discipline: write an ADR when a decision is made, not months later.
- Superseding (not editing) preserves history.
