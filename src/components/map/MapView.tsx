"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MlMap, Marker as MlMarker, GeoJSONSource } from "maplibre-gl";
import type { LngLat, MarkerKind } from "@/types/geo";
import { MARKER_COLORS } from "./markerStyle";

export interface MapMarker {
  id: string;
  position: LngLat;
  kind: MarkerKind | "result" | "peer" | "claim";
  title: string;
  /** Short text inside the pin (e.g. sequence number). */
  badge?: string;
  color?: string;
  selected?: boolean;
  dimmed?: boolean;
}

export interface MapLine {
  id: string;
  coordinates: LngLat[];
  color: string;
  dashed?: boolean;
  width?: number;
}

export interface FlyRequest {
  key: number;
  position?: LngLat;
  zoom?: number;
  bounds?: [number, number, number, number];
}

interface Props {
  styleUrl: string;
  center: LngLat;
  zoom: number;
  maxBounds: [number, number, number, number];
  outline: LngLat[];
  markers: MapMarker[];
  lines: MapLine[];
  fly?: FlyRequest;
  crosshair?: boolean;
  onMarkerClick: (id: string) => void;
  onMapClick?: (p: LngLat) => void;
  onView?: (bounds: [number, number, number, number], zoom: number) => void;
  onStatus?: (s: "loading" | "ready" | "tiles-error" | "no-webgl") => void;
}

const LINES_SRC = "cf-lines";
const AREA_SRC = "cf-area";

function pinHtml(m: MapMarker): string {
  if (m.kind === "peer") {
    return `<div class="cf-peer" style="--c:${m.color}"><span></span><b>${escapeHtml(m.badge ?? "")}</b></div>`;
  }
  if (m.kind === "claim") {
    return `<div class="cf-claim" style="--c:${m.color ?? "#c9a14a"}"></div>`;
  }
  const style = m.kind === "result" ? MARKER_COLORS.poi : MARKER_COLORS[m.kind];
  const fill = m.color ?? style.fill;
  const inner = m.badge ? `<text x="14" y="18" text-anchor="middle" font-size="10" font-weight="700" font-family="Inter,system-ui" fill="${style.text}">${escapeHtml(m.badge)}</text>` : `<circle cx="14" cy="13.5" r="4" fill="${m.kind === "result" ? "#52525b" : "rgba(0,0,0,0.35)"}"/>`;
  const size = m.kind === "result" ? 22 : 28;
  return `<svg width="${size}" height="${size * 1.32}" viewBox="0 0 28 37" aria-hidden="true"><path d="M14 36c-1.2-4.2-12-12.3-12-21.4C2 7.6 7.4 2 14 2s12 5.6 12 12.6C26 23.7 15.2 31.8 14 36z" fill="${fill}" stroke="${style.ring}" stroke-width="2"/>${inner}</svg>`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function linesGeoJSON(lines: MapLine[]) {
  return {
    type: "FeatureCollection" as const,
    features: lines.map((l) => ({
      type: "Feature" as const,
      properties: { id: l.id, color: l.color, dashed: l.dashed ? 1 : 0, width: l.width ?? 3 },
      geometry: { type: "LineString" as const, coordinates: l.coordinates },
    })),
  };
}

export function MapView(props: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef(new Map<string, { m: MlMarker; html: string; el: HTMLElement }>());
  const latest = useRef(props);
  latest.current = props;
  const [loaded, setLoaded] = useState(false);
  const mlRef = useRef<typeof import("maplibre-gl") | null>(null);

  /* ---------- create map once ---------- */
  useEffect(() => {
    let disposed = false;
    (async () => {
      const ml = await import("maplibre-gl");
      if (disposed || !el.current) return;
      // The worker is served from /public (see scripts/copy-maplibre-worker.mjs).
      ml.setWorkerUrl(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/vendor/maplibre-gl-worker.mjs`);
      mlRef.current = ml;
      const p = latest.current;
      p.onStatus?.("loading");
      let m: MlMap;
      try {
        m = new ml.Map({
          container: el.current,
          style: p.styleUrl,
          center: p.center,
          zoom: p.zoom,
          // Start framed on the case's investigation area, whatever the screen size.
          bounds: [
            [p.maxBounds[0], p.maxBounds[1]],
            [p.maxBounds[2], p.maxBounds[3]],
          ],
          fitBoundsOptions: { padding: 24 },
          maxBounds: [
            [p.maxBounds[0] - 0.25, p.maxBounds[1] - 0.15],
            [p.maxBounds[2] + 0.25, p.maxBounds[3] + 0.15],
          ],
          minZoom: 9,
          maxZoom: 19,
          attributionControl: { compact: false },
          dragRotate: false,
          pitchWithRotate: false,
        });
      } catch {
        p.onStatus?.("no-webgl");
        return;
      }
      map.current = m;
      (el.current as HTMLDivElement & { __map?: MlMap }).__map = m;
      m.touchZoomRotate.disableRotation();
      m.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      m.addControl(new ml.ScaleControl({ unit: "metric" }), "bottom-left");

      const addOverlays = () => {
        const cur = latest.current;
        if (!m.getSource(AREA_SRC)) {
          m.addSource(AREA_SRC, {
            type: "geojson",
            data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [cur.outline] } },
          });
          m.addLayer({ id: "cf-area-fill", type: "fill", source: AREA_SRC, paint: { "fill-color": "#c9a14a", "fill-opacity": 0.04 } });
          m.addLayer({ id: "cf-area-line", type: "line", source: AREA_SRC, paint: { "line-color": "#b8892c", "line-width": 2, "line-dasharray": [3, 2], "line-opacity": 0.8 } });
        }
        if (!m.getSource(LINES_SRC)) {
          m.addSource(LINES_SRC, { type: "geojson", data: linesGeoJSON(cur.lines) });
          m.addLayer({
            id: "cf-lines-casing",
            type: "line",
            source: LINES_SRC,
            filter: ["==", ["get", "dashed"], 0],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": "#ffffff", "line-width": ["+", ["get", "width"], 3], "line-opacity": 0.85 },
          });
          m.addLayer({
            id: "cf-lines-solid",
            type: "line",
            source: LINES_SRC,
            filter: ["==", ["get", "dashed"], 0],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": ["get", "color"], "line-width": ["get", "width"] },
          });
          m.addLayer({
            id: "cf-lines-dashed",
            type: "line",
            source: LINES_SRC,
            filter: ["==", ["get", "dashed"], 1],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": ["get", "color"], "line-width": ["get", "width"], "line-dasharray": [1.5, 1.5] },
          });
        }
      };

      m.on("style.load", () => {
        styleLoaded = true;
        addOverlays();
        setLoaded(true);
        latest.current.onStatus?.("ready");
      });
      let styleLoaded = false;
      m.on("error", (e) => {
        const err = e as unknown as { error?: { message?: string; status?: number }; sourceId?: string; tile?: unknown };
        console.warn("[map]", err.error?.message ?? e);
        // Only a style that never loads, or failing tiles, is worth telling the player about.
        if (!styleLoaded || err.tile || err.sourceId) latest.current.onStatus?.("tiles-error");
      });
      m.on("click", (e) => latest.current.onMapClick?.([e.lngLat.lng, e.lngLat.lat]));
      const emitView = () => {
        const b = m.getBounds();
        latest.current.onView?.([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], m.getZoom());
      };
      m.on("moveend", emitView);
      m.once("load", emitView);
    })();
    return () => {
      disposed = true;
      markers.current.forEach(({ m }) => m.remove());
      markers.current.clear();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  /* ---------- style switching ---------- */
  const firstStyle = useRef(props.styleUrl);
  useEffect(() => {
    const m = map.current;
    if (!m || props.styleUrl === firstStyle.current) return;
    firstStyle.current = props.styleUrl;
    latest.current.onStatus?.("loading");
    m.setStyle(props.styleUrl);
  }, [props.styleUrl]);

  /* ---------- lines ---------- */
  useEffect(() => {
    const src = map.current?.getSource(LINES_SRC) as GeoJSONSource | undefined;
    src?.setData(linesGeoJSON(props.lines));
  }, [props.lines, loaded]);

  /* ---------- markers (diffed by id) ---------- */
  useEffect(() => {
    const m = map.current;
    const ml = mlRef.current;
    if (!m || !ml) return;
    const seen = new Set<string>();
    for (const mk of props.markers) {
      seen.add(mk.id);
      const html = pinHtml(mk);
      const existing = markers.current.get(mk.id);
      // Never replace className: MapLibre's own classes (position, anchor) live on this element.
      const setState = (n: HTMLElement) => {
        n.classList.toggle("is-selected", Boolean(mk.selected));
        n.classList.toggle("is-dimmed", Boolean(mk.dimmed));
      };
      if (existing) {
        if (existing.html !== html) {
          existing.el.innerHTML = `<span class="cf-pin">${html}</span>`;
          existing.html = html;
        }
        setState(existing.el);
        existing.el.title = mk.title;
        existing.el.setAttribute("aria-label", mk.title);
        existing.m.setLngLat(mk.position);
        existing.el.dataset.lngLat = mk.position.join(",");
        continue;
      }
      const node = document.createElement("button");
      node.type = "button";
      node.classList.add("cf-marker", `cf-k-${mk.kind}`);
      setState(node);
      node.title = mk.title;
      node.setAttribute("aria-label", mk.title);
      node.dataset.markerId = mk.id;
      node.dataset.lngLat = mk.position.join(",");
      node.innerHTML = `<span class="cf-pin">${html}</span>`;
      node.addEventListener("click", (e) => {
        e.stopPropagation();
        latest.current.onMarkerClick(mk.id);
      });
      const anchor = mk.kind === "peer" || mk.kind === "claim" ? "center" : "bottom";
      const marker = new ml.Marker({ element: node, anchor }).setLngLat(mk.position).addTo(m);
      markers.current.set(mk.id, { m: marker, html, el: node });
    }
    for (const [id, v] of markers.current) {
      if (!seen.has(id)) {
        v.m.remove();
        markers.current.delete(id);
      }
    }
  }, [props.markers, loaded]);

  /* ---------- fly requests ---------- */
  useEffect(() => {
    const m = map.current;
    const f = props.fly;
    if (!m || !f) return;
    if (f.bounds) m.fitBounds([[f.bounds[0], f.bounds[1]], [f.bounds[2], f.bounds[3]]], { padding: 70, duration: 900, maxZoom: 16 });
    else if (f.position) m.flyTo({ center: f.position, zoom: Math.max(m.getZoom(), f.zoom ?? 15), duration: 900, essential: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.fly?.key]);

  // MapLibre forces `position: relative` on its container, so the sizing lives on a wrapper.
  return (
    <div className={`absolute inset-0 ${props.crosshair ? "cf-crosshair" : ""}`}>
      <div ref={el} className="h-full w-full" data-testid="map" />
    </div>
  );
}
