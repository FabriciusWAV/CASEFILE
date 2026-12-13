/**
 * Map provider configuration. Everything is overridable at build time with
 * NEXT_PUBLIC_* variables, so no provider is hard-wired (no Google Maps).
 *
 * Defaults (no API key needed):
 *  - Tiles/styles: OpenFreeMap (vector tiles built from OpenStreetMap data)
 *  - Search:       Nominatim (OSM geocoder) — max 1 request/second, no autocomplete
 *  - POI search:   Overpass API
 *  - Routing:      OSRM on routing.openstreetmap.de (FOSSGIS) — car and foot profiles
 *
 * With NEXT_PUBLIC_MAPTILER_KEY set, MapTiler styles (incl. satellite) are offered.
 */

export interface MapStyleOption {
  id: string;
  label: string;
  url: string;
}

const env = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

const maptilerKey = env(process.env.NEXT_PUBLIC_MAPTILER_KEY);
const customStyle = env(process.env.NEXT_PUBLIC_MAP_STYLE_URL);

function styles(): MapStyleOption[] {
  if (maptilerKey) {
    const mt = (s: string) => `https://api.maptiler.com/maps/${s}/style.json?key=${maptilerKey}`;
    return [
      { id: "standard", label: "Standard", url: customStyle ?? mt("streets-v2") },
      { id: "light", label: "Lys", url: mt("dataviz") },
      { id: "dark", label: "Mørk", url: mt("streets-v2-dark") },
      { id: "satellite", label: "Satellit", url: mt("hybrid") },
    ];
  }
  const ofm = (s: string) => `https://tiles.openfreemap.org/styles/${s}`;
  return [
    { id: "standard", label: "Standard", url: customStyle ?? ofm("liberty") },
    { id: "light", label: "Lys", url: ofm("positron") },
    { id: "dark", label: "Mørk", url: ofm("dark") },
  ];
}

export const mapConfig = {
  provider: maptilerKey ? "MapTiler" : customStyle ? "Brugerdefineret" : "OpenFreeMap",
  styles: styles(),
  geocoderUrl: env(process.env.NEXT_PUBLIC_GEOCODER_URL) ?? "https://nominatim.openstreetmap.org",
  overpassUrl: env(process.env.NEXT_PUBLIC_OVERPASS_URL) ?? "https://overpass-api.de/api/interpreter",
  routing: {
    driving: env(process.env.NEXT_PUBLIC_ROUTING_DRIVING_URL) ?? "https://routing.openstreetmap.de/routed-car/route/v1/driving",
    walking: env(process.env.NEXT_PUBLIC_ROUTING_WALKING_URL) ?? "https://routing.openstreetmap.de/routed-foot/route/v1/foot",
  },
  /** Shown in the UI in addition to the attribution the map style carries itself. */
  attribution: "Kortdata © OpenStreetMap-bidragydere (ODbL)",
};
