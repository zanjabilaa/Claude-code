# M_ — <Module name>

> Copy this file to `modules/M<n>-<slug>.md` for every new module. The **Security thread**
> and **Code-structure thread** sections are mandatory — do not delete them.

## Goal (one sentence)

<What this module delivers, in one sentence.>

## In scope / Out of scope

- **In:** <the concrete things built here>
- **Out:** <what is explicitly deferred — name the module that owns it>

## Dependencies

- **Requires:** <earlier modules that must be complete>
- **Blocks:** <later modules that wait on this one>

## Security thread — MANDATORY

- Trust-boundary note: <is anything here an authorization decision? It must not be, unless
  it is enforced server-side.>
- Secrets: <no secret in the client bundle; how any key is scoped/restricted>
- Data: <no real PII in mock data / fixtures / git history>

## Code-structure thread — MANDATORY

- Where the code lives (folders) and the import rules it must obey.
- Which interfaces/seams it must go through (e.g. `src/data/*`).

## Build notes

<Concrete guidance, commands, snippets an agent can follow.>

## Exit criteria (checklist)

- [ ] Feature works as described with no console errors
- [ ] `npm run lint` and `npm test` green on changed files
- [ ] No `VITE_*` value or client state gates a real capability
- [ ] Docs updated: this brief, plus `security/posture.md` if a boundary changed
- [ ] Any real decision recorded as an ADR in `decisions/`
