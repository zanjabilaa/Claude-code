# M1 — PIN access (UX gate, not security)

## Goal (one sentence)

A client-side PIN screen that gates *rendering* of the app during early prototyping —
explicitly labeled as UX-only, never a security boundary.

## In scope / Out of scope

- **In:** a PIN entry screen, a `usePinAccess()` hook, gated rendering of routes, a clear
  "prototype access only" note in the UI and code.
- **Out:** real authentication (that is Supabase Auth in M3), any data protection.

## Dependencies

- **Requires:** M0.
- **Blocks:** nothing hard — but do **not** let later modules treat the PIN as security.

## Security thread — MANDATORY

- **This is cosmetic.** The PIN lives in the client; a user can bypass it via devtools.
  It exists to keep casual visitors out of an unfinished prototype, nothing more.
- **Never** compare against a `VITE_*` value and call it protection, and **never** gate a
  real capability (a fetch, a query, a write) on `hasPinAccess()`.
- When M3 lands, real access is Supabase Auth + RLS. The PIN may remain as a prototype
  curtain or be removed — record the decision as an ADR.

## Code-structure thread — MANDATORY

- Hook in `hooks/usePinAccess.js`; gate component in `components/layout/`.
- State via Zustand or React context; persisted in `sessionStorage` (render-only).

## Build notes

```jsx
// Rendering-only gate. NOT a security control.
function RequirePin({ children }) {
  const { unlocked } = usePinAccess()
  return unlocked ? children : <PinScreen />
}
```

Add a visible banner in non-prod: *"Prototype — PIN is UX-only, not authentication."*

## Exit criteria (checklist)

- [ ] PIN screen gates rendering; wrong PIN blocks the UI
- [ ] Code + UI clearly label it as UX-only
- [ ] No data call or capability depends on the PIN
- [ ] `npm run lint` / `npm test` green on changed files
