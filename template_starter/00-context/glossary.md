# Glossary & naming layers

Keep these three layers distinct — in code, docs, commits, and conversation.

<!-- FILL IN for your project. Example rows shown; replace them. -->

| Layer | Meaning | Example |
|---|---|---|
| **Product name** | What users/stakeholders call it | *ParaTech Platform* |
| **Codename** | Repo / npm / Git host slug | `swift-wh-ag` |
| **Module** | A feature area inside the app | *Map Explorer*, *Admin Panel* |

## Rules

- Public-facing UI uses the **product name**.
- Folders, package names, and repo URLs use the **codename**.
- Route groups and nav sections map to **modules**.
- If you rename any layer, record it as an ADR and update this table.

## Term list

<!-- Add domain terms so agents don't guess. -->

| Term | Definition |
|---|---|
| RLS | Postgres Row-Level Security — the real authorization boundary |
| Seam | A stable interface (`src/data/*`) that hides whether data is mock or live |
| Anon key | Supabase public key shipped in the client; safe to expose, still RLS-gated |
