# Foundation — Design system (theme + charts)

The app has **one** visual language. Agreed here before feature code so every module reads
as one system.

## Core theme — shadcn/ui, clean white-dominant

- **UI kit:** [shadcn/ui](https://ui.shadcn.com) — Radix primitives + Tailwind, copied
  **into** the repo (not an npm dependency). Components live in `src/components/ui/`.
- **Look:** clean, **white-dominant**, minimal. Neutral base, generous whitespace, thin
  borders, subtle shadows. Content is black-on-white; color is used sparingly for a single
  accent and for state (success/warn/error).
- **Tokens:** all color/radius come from CSS variables (shadcn convention), so charts,
  components, and future dark mode stay in sync. Never hard-code hex in components.

### Setup

```bash
# Tailwind v4 already configured (see tooling.md). Then:
npx shadcn@latest init      # style: "new-york", base color: "neutral", CSS variables: yes
npx shadcn@latest add button card dialog input dropdown-menu badge table tabs
```

### Theme tokens (white-dominant baseline)

Define in `src/index.css`. Neutral, white background, near-black foreground, one accent.

```css
@import 'tailwindcss';

:root {
  --background: 0 0% 100%;         /* white dominant */
  --foreground: 240 10% 4%;        /* near-black text */
  --card: 0 0% 100%;
  --card-foreground: 240 10% 4%;
  --muted: 240 5% 96%;             /* light grey surfaces */
  --muted-foreground: 240 4% 46%;
  --border: 240 6% 90%;            /* thin light borders */
  --input: 240 6% 90%;
  --primary: 240 6% 10%;           /* accent = near-black by default */
  --primary-foreground: 0 0% 98%;
  --ring: 240 5% 65%;
  --radius: 0.5rem;
}
/* Optional dark mode later — add `.dark { ... }`; keep white-dominant as the default. */
```

### Rules

- Build screens from `components/ui/*` primitives — don't hand-roll buttons/cards.
- Keep surfaces white/`muted`; reserve saturated color for the single accent + status.
- Respect `--radius` and border tokens everywhere for a consistent feel.

## Charts — nivo (nivo.rocks)

**Any graph/chart uses [nivo](https://nivo.rocks).** Do not introduce a second charting
library — one system, one look.

### Install (only the chart types you use)

```bash
npm install @nivo/core
npm install @nivo/bar @nivo/line @nivo/pie   # add others as needed (@nivo/heatmap, etc.)
```

### Where charts live

- Reusable chart wrappers in `src/components/charts/` (e.g. `BarChart.jsx`,
  `LineChart.jsx`) — thin wrappers over nivo that inject the shared theme.
- Chart **data** comes only from the `src/data/*` seam (mock in M2, live in M4) — never a
  direct fetch inside a chart.

### Shared nivo theme (matches shadcn tokens)

Charts must inherit the white-dominant look. Define one theme and reuse it:

```js
// src/components/charts/nivoTheme.js
// White background, muted gridlines/axes, near-black text — mirrors the shadcn tokens.
export const nivoTheme = {
  background: 'transparent',
  text: { fontSize: 12, fill: 'hsl(240 4% 46%)' },        // muted-foreground
  axis: {
    domain: { line: { stroke: 'hsl(240 6% 90%)' } },       // border
    ticks: { line: { stroke: 'hsl(240 6% 90%)' }, text: { fill: 'hsl(240 4% 46%)' } },
    legend: { text: { fill: 'hsl(240 10% 4%)' } },         // foreground
  },
  grid: { line: { stroke: 'hsl(240 5% 96%)' } },           // muted
  tooltip: {
    container: {
      background: 'hsl(0 0% 100%)',
      color: 'hsl(240 10% 4%)',
      fontSize: 12,
      border: '1px solid hsl(240 6% 90%)',
      borderRadius: 8,
    },
  },
}

// A restrained categorical palette — neutral first, accent for emphasis.
export const nivoColors = ['#18181b', '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#a1a1aa']
```

### Example wrapper

```jsx
// src/components/charts/BarChart.jsx
import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme, nivoColors } from './nivoTheme'

export default function BarChart({ data, keys, indexBy }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveBar
        data={data}
        keys={keys}
        indexBy={indexBy}
        theme={nivoTheme}
        colors={nivoColors}
        margin={{ top: 16, right: 16, bottom: 40, left: 48 }}
        padding={0.3}
        borderRadius={4}
        axisBottom={{ tickSize: 0, tickPadding: 8 }}
        axisLeft={{ tickSize: 0, tickPadding: 8 }}
        enableGridX={false}
      />
    </div>
  )
}
```

### Rules

- Every chart passes `theme={nivoTheme}` and uses `nivoColors` — no per-chart ad-hoc colors.
- Prefer `Responsive*` variants inside a sized container (charts need explicit height).
- Keep charts white-background and low-ink: thin axes, light grid, no heavy fills.
