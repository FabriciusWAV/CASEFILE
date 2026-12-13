/**
 * Clients for real-world map services (OpenStreetMap ecosystem).
 * Results are REAL places and are always tagged `source: "osm"` so the UI can
 * keep them visibly separate from fictional case material.
 */
import type { LngLat } from "@/types/geo";
import { mapConfig } from "./config";

export interface RealPlace {
  id: string; // e.g. "osm:node/123"
  source: "osm";
  name: string;
  address: string;
  category: string;
  position: LngLat;
}

/* ---------------- polite request helpers ---------------- */

const cache = new Map<string, unknown>();
let lastNominatim = 0;

/** Nominatim usage policy: max 1 request per second, cache results. */
async function nominatimThrottle() {
  const wait = lastNominatim + 1100 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastNominatim = Date.now();
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const key = url + (init?.body ? String(init.body) : "");
  if (cache.has(key)) return cache.get(key) as T;
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as T;
  cache.set(key, json);
  return json;
}

/* ---------------- address & free-text search (Nominatim) ---------------- */

interface NominatimResult {
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  category?: string;
  type?: string;
  address?: Record<string, string>;
}

const TYPE_LABELS: Record<string, string> = {
  fuel: "Tankstation", hotel: "Hotel", restaurant: "Restaurant", cafe: "Café", bar: "Bar", pub: "Værtshus",
  fast_food: "Fastfood", parking: "Parkering", hospital: "Hospital", clinic: "Klinik", pharmacy: "Apotek",
  police: "Politi", townhall: "Rådhus", library: "Bibliotek", school: "Skole", park: "Park",
  station: "Station", supermarket: "Supermarked", house: "Adresse", residential: "Vej", primary: "Vej",
  secondary: "Vej", tertiary: "Vej", road: "Vej", building: "Bygning", square: "Plads",
};

function formatAddress(a: Record<string, string> | undefined): string {
  if (!a) return "";
  const street = [a.road ?? a.pedestrian ?? a.square, a.house_number].filter(Boolean).join(" ");
  const city = [a.postcode, a.city ?? a.town ?? a.village ?? a.suburb].filter(Boolean).join(" ");
  return [street, city].filter(Boolean).join(", ");
}

export async function searchPlaces(query: string, opts: { countryCode: string; bounds: [number, number, number, number] }): Promise<RealPlace[]> {
  const [w, s, e, n] = opts.bounds;
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "10",
    countrycodes: opts.countryCode,
    viewbox: `${w},${n},${e},${s}`,
    bounded: "0",
    "accept-language": "da",
  });
  const url = `${mapConfig.geocoderUrl}/search?${params}`;
  if (!cache.has(url)) await nominatimThrottle();
  const rows = await getJson<NominatimResult[]>(url);
  return rows.map((r) => ({
    id: `osm:${r.osm_type}/${r.osm_id}`,
    source: "osm" as const,
    name: r.name || r.display_name.split(",")[0],
    address: formatAddress(r.address) || r.display_name,
    category: TYPE_LABELS[r.type ?? ""] ?? TYPE_LABELS[r.category ?? ""] ?? "Sted",
    position: [Number(r.lon), Number(r.lat)] as LngLat,
  }));
}

/** Nearest real street/area for a coordinate (used to ground fictional markers). */
export async function reverseGeocode(p: LngLat): Promise<string | null> {
  const params = new URLSearchParams({ lat: String(p[1]), lon: String(p[0]), format: "jsonv2", zoom: "17", addressdetails: "1", "accept-language": "da" });
  const url = `${mapConfig.geocoderUrl}/reverse?${params}`;
  if (!cache.has(url)) await nominatimThrottle();
  const r = await getJson<NominatimResult>(url);
  const a = r.address ?? {};
  // Only public geography — street and district, never a house number.
  const parts = [a.road ?? a.pedestrian ?? a.square, a.suburb ?? a.city_district ?? a.city].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

/* ---------------- points of interest (Overpass) ---------------- */

export interface PoiCategory {
  id: string;
  label: string;
  filter: string; // Overpass tag filter(s)
}

export const POI_CATEGORIES: PoiCategory[] = [
  { id: "fuel", label: "Tankstationer", filter: '["amenity"="fuel"]' },
  { id: "hotel", label: "Hoteller", filter: '["tourism"~"^(hotel|hostel|guest_house)$"]' },
  { id: "food", label: "Restauranter & barer", filter: '["amenity"~"^(restaurant|cafe|bar|pub|fast_food)$"]' },
  { id: "shop", label: "Butikker", filter: '["shop"~"^(supermarket|convenience|kiosk|department_store|mall)$"]' },
  { id: "parking", label: "Parkering", filter: '["amenity"="parking"]' },
  { id: "health", label: "Hospitaler & klinikker", filter: '["amenity"~"^(hospital|clinic)$"]' },
  { id: "public", label: "Offentlige bygninger", filter: '["amenity"~"^(townhall|police|library|courthouse|fire_station|post_office)$"]' },
  { id: "park", label: "Parker", filter: '["leisure"="park"]' },
  { id: "station", label: "Stationer", filter: '["railway"~"^(station|halt)$"]' },
];

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function tagAddress(t: Record<string, string>): string {
  const street = [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" ");
  const city = [t["addr:postcode"], t["addr:city"]].filter(Boolean).join(" ");
  return [street, city].filter(Boolean).join(", ");
}

export async function searchPois(category: PoiCategory, bbox: [number, number, number, number], limit = 80): Promise<RealPlace[]> {
  const [w, s, e, n] = bbox.map((v) => Number(v.toFixed(4)));
  const q = `[out:json][timeout:20];nwr${category.filter}["name"](${s},${w},${n},${e});out center tags ${limit};`;
  const res = await getJson<{ elements: OverpassElement[] }>(mapConfig.overpassUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(q)}`,
  });
  return res.elements
    .map((el) => {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (lat == null || lon == null) return null;
      const t = el.tags ?? {};
      return {
        id: `osm:${el.type}/${el.id}`,
        source: "osm" as const,
        name: t.name ?? category.label,
        address: tagAddress(t),
        category: TYPE_LABELS[t.amenity ?? t.tourism ?? t.shop ?? t.leisure ?? t.railway ?? ""] ?? category.label,
        position: [lon, lat] as LngLat,
      };
    })
    .filter((p): p is RealPlace => p !== null);
}

/* ---------------- routing (OSRM) ---------------- */

export type TravelMode = "driving" | "walking";

export interface RouteResult {
  mode: TravelMode;
  distance: number; // metres
  duration: number; // seconds
  geometry: LngLat[];
  estimated: "osrm" | "straight-line";
}

export async function route(from: LngLat, to: LngLat, mode: TravelMode): Promise<RouteResult> {
  const base = mapConfig.routing[mode];
  const url = `${base}/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson&alternatives=false&steps=false`;
  try {
    const r = await getJson<{ code: string; routes: { distance: number; duration: number; geometry: { coordinates: LngLat[] } }[] }>(url);
    if (r.code !== "Ok" || !r.routes[0]) throw new Error(r.code);
    const best = r.routes[0];
    return { mode, distance: best.distance, duration: best.duration, geometry: best.geometry.coordinates, estimated: "osrm" };
  } catch {
    // Fallback: straight line with a conservative average speed. Clearly labelled in the UI.
    const d = haversine(from, to);
    const speed = mode === "driving" ? 30 / 3.6 : 4.8 / 3.6; // m/s
    return { mode, distance: d, duration: (d * 1.3) / speed, geometry: [from, to], estimated: "straight-line" };
  }
}

/* ---------------- geometry helpers ---------------- */

export function haversine(a: LngLat, b: LngLat): number {
  const R = 6371000;
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b[1] - a[1]);
  const dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m: number): string {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0).replace(".", ",")} km`;
}

export function formatDuration(s: number): string {
  const min = Math.round(s / 60);
  if (min < 60) return `${Math.max(1, min)} min`;
  return `${Math.floor(min / 60)} t ${min % 60} min`;
}
