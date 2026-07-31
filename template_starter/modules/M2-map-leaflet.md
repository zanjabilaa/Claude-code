# M2 — Map (Leaflet) with layer selection

## Goal (one sentence)

An interactive Leaflet map with a **layer selector** (switch base maps + toggle data
overlays), rendering markers/shapes from **mock data only** through the `src/data/` seam.

## In scope / Out of scope

- **In:** Leaflet map component, base-layer switcher (e.g. Street / Satellite / Dark),
  overlay layers (e.g. sites, routes, zones) toggled via a layers control, markers/popups,
  fit-to-bounds, responsive container.
- **Out:** any network/data fetch beyond the mock seam, clustering at scale (defer),
  editing/drawing (later module), auth.

## Dependencies

- **Requires:** M0 (shell). M1 optional.
- **Blocks:** M4 (real data swaps the mock seam behind this map).

## Security thread — MANDATORY

- Tile URLs are public config — fine to ship. If you use a keyed tile provider (Mapbox,
  MapTiler), the key is a `VITE_*` value: **restrict it by HTTP referrer/domain** in the
  provider dashboard, since it is publicly visible in the bundle.
- **Mock data must contain zero real coordinates/PII.** Use obviously-fake or coarsened
  points — this data lives in git forever.
- Nothing here is an authorization decision.

## Code-structure thread — MANDATORY

- Map lives in `components/map/` (e.g. `MapView.jsx`, `LayerControl.jsx`).
- Map data comes **only** from `src/data/*` (e.g. `data/sites.js`, `data/routes.js`) —
  never a direct fetch. This is the seam M4 swaps to Supabase.
- Keep Leaflet CSS import in one place (map entry), not scattered.

## Build notes

Install:

```bash
npm install leaflet react-leaflet
```

Import Leaflet's CSS once (e.g. in `components/map/MapView.jsx` or `index.css`):

```js
import 'leaflet/dist/leaflet.css'
```

### Layer selection with `<LayersControl>`

`react-leaflet` ships a layers control: **base layers** are mutually exclusive (radio),
**overlays** are independent toggles (checkbox).

```jsx
// components/map/MapView.jsx
import { MapContainer, TileLayer, LayersControl, LayerGroup, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useState } from 'react'
import { listSites } from '../../data/sites'

const { BaseLayer, Overlay } = LayersControl

export default function MapView() {
  const [sites, setSites] = useState([])
  useEffect(() => { listSites().then(setSites) }, [])   // mock in M2, live in M4

  return (
    <MapContainer center={[1.3521, 103.8198]} zoom={11} className="h-full w-full">
      <LayersControl position="topright">
        {/* Base layers — pick one */}
        <BaseLayer checked name="Street">
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
        </BaseLayer>
        <BaseLayer name="Dark">
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png" />
        </BaseLayer>

        {/* Overlays — toggle independently */}
        <Overlay checked name="Sites">
          <LayerGroup>
            {sites.map((s) => (
              <Marker key={s.id} position={[s.lat, s.lng]}>
                <Popup>{s.name}</Popup>
              </Marker>
            ))}
          </LayerGroup>
        </Overlay>
      </LayersControl>
    </MapContainer>
  )
}
```

### Gotchas

- **Container needs an explicit height** or the map is invisible — `h-full`/`h-[70vh]`
  and ensure the parent has height.
- **Default marker icons** break under bundlers. Fix once:

  ```js
  import L from 'leaflet'
  import icon from 'leaflet/dist/images/marker-icon.png'
  import iconShadow from 'leaflet/dist/images/marker-shadow.png'
  L.Marker.prototype.options.icon = L.icon({ iconUrl: icon, shadowUrl: iconShadow })
  ```

- For a custom layer panel instead of Leaflet's built-in control, build a `LayerControl`
  component that flips overlay visibility in a Zustand store — keep base-layer state there
  too so the selection persists across navigation.

### Mock data example (no real PII)

```js
// src/data/sites.js  (M2)
const MOCK_SITES = [
  { id: 's1', name: 'Demo Site A', lat: 1.30, lng: 103.80 },
  { id: 's2', name: 'Demo Site B', lat: 1.35, lng: 103.87 },
]
export async function listSites() { return MOCK_SITES }
```

## Exit criteria (checklist)

- [ ] Map renders; base-layer switch and ≥1 overlay toggle both work
- [ ] All map data flows through `src/data/*` (no direct fetch)
- [ ] Mock data has no real coordinates/PII; any tile key is domain-restricted
- [ ] No console errors; markers render correctly
- [ ] `npm run lint` / `npm test` green on changed files
