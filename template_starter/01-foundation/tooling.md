# Foundation — Tooling

Set this up **before** any feature code. The point is that quality gates exist from
commit #1, so debt never accumulates unchecked.

## Stack versions (targets)

| Tool | Version | Role |
|---|---|---|
| Vite | ^5 | Dev server + bundler |
| React / React-DOM | ^18.3 | UI |
| Tailwind CSS | ^4 (`@tailwindcss/vite`) | Styling, no PostCSS config |
| shadcn/ui | CLI (`npx shadcn`) | UI kit + clean white-dominant theme; copied into `components/ui/` — see [design-system](design-system.md) |
| nivo | latest (`@nivo/*`) | The charting library — see [design-system](design-system.md) |
| Zustand | ^5 | State |
| lucide-react | latest | Icons |
| leaflet + react-leaflet | latest | Map (added in M2) |
| @supabase/supabase-js | ^2 | Backend client (added in M3) |
| ESLint | ^9 (flat config) | Lint, incl. `eslint-plugin-security` |
| Prettier | ^3 | Format |
| Vitest + jsdom | ^2 / ^25 | Tests |
| Husky + lint-staged | ^9 / ^15 | Git hooks |

## Bootstrap

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm install zustand lucide-react
npm install -D @tailwindcss/vite tailwindcss \
  eslint @eslint/js eslint-plugin-react eslint-plugin-react-hooks \
  eslint-plugin-security eslint-config-prettier \
  prettier vitest jsdom husky lint-staged
```

## `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Import Tailwind once in your CSS entry (no config file needed for v4):

```css
/* src/index.css */
@import 'tailwindcss';
```

## UI kit & charts

The visual language (shadcn/ui theme + nivo charts) is defined in
[`design-system.md`](design-system.md). Initialize them right after Tailwind:

```bash
npx shadcn@latest init          # style "new-york", base color "neutral", CSS variables
npx shadcn@latest add button card dialog input table tabs badge
npm install @nivo/core @nivo/bar @nivo/line @nivo/pie
```

## Scripts (`package.json`)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "prepare": "husky"
  }
}
```

## Git hooks (Husky)

- **pre-commit** → `lint-staged` on changed files only (fast).
- **pre-push** → `npm test`.

```json
{
  "lint-staged": {
    "*.{js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{ts,tsx,json,css,md}": ["prettier --write"]
  }
}
```

```bash
npx husky init
echo 'npx lint-staged' > .husky/pre-commit
echo 'npm test' > .husky/pre-push
```

## ESLint note

Enable `eslint-plugin-security` from day one — it flags common client-side footguns.
Gate CI/hooks on **changed files** so a legacy-debt backlog never blocks new work; a
full-repo `lint` may be red by design during a burn-down.

## Environment variables

Create `.env` (git-ignored) and document required keys in `.env.example` (committed):

```
# .env.example — safe to commit; contains NO real secrets
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_HCAPTCHA_SITEKEY=
```

Remember: every `VITE_*` is public. See
[`security-baseline.md`](security-baseline.md).
