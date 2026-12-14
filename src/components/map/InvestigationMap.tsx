"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Car, Crosshair, Footprints, Layers, ListFilter, Loader2, MapPin, MapPinned, Navigation, Route as RouteIcon, Scale, Search, Users,
} from "lucide-react";
import type { AlibiClaim, AlibiObservation, CaseLocation, LngLat, MarkerKind } from "@/types/geo";
import type { BoardNode } from "@/types/progress";
import type { AlibiNoteData, AlibiTagData, MarkerData, SelectionData } from "@/lib/collab/types";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { useRoom } from "@/lib/collab/RoomProvider";
import { useSharedBoard } from "@/lib/collab/useSharedBoard";
import { isMet } from "@/lib/game/conditions";
import { mapConfig } from "@/lib/geo/config";
import {
  POI_CATEGORIES, formatDistance, formatDuration, haversine, route as calcRoute, searchPlaces, searchPois,
  type RealPlace, type RouteResult, type TravelMode,
} from "@/lib/geo/services";
import { formatEventTime } from "@/lib/format";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, Button, cx } from "@/components/ui/primitives";
import { MapView, type FlyRequest, type MapLine, type MapMarker } from "./MapView";
import { MARKER_COLORS, MARKER_ORDER } from "./markerStyle";
import { CaseLocationDetails, MarkerDetails, ResultDetails } from "./LocationDetails";

type Tab = "places" | "search" | "alibi" | "route";
type Sel = { type: "case"; id: string } | { type: "marker"; id: string } | { type: "result"; place: RealPlace } | null;

const uid = () => Math.random().toString(36).slice(2, 10);
const minutesBetween = (a: string, b: string) => Math.round((Date.parse(b + ":00Z") - Date.parse(a + ":00Z")) / 60000);
const addMinutes = (a: string, m: number) => new Date(Date.parse(a + ":00Z") + m * 60000).toISOString().slice(0, 16);

export function InvestigationMap() {
  const { data, progress, flags, ui, logActivity } = useActiveCase();
  const room = useRoom();
  const { board, setBoard } = useSharedBoard();
  const geo = data.geo;

  const [tab, setTab] = useState<Tab>("places");
  const [sel, setSel] = useState<Sel>(null);
  const [styleId, setStyleId] = useState(mapConfig.styles[0].id);
  const [filters, setFilters] = useState<Set<MarkerKind>>(new Set(MARKER_ORDER));
  const [fly, setFly] = useState<FlyRequest>();
  const [view, setView] = useState<{ bounds: [number, number, number, number]; zoom: number }>({ bounds: geo.area.bounds, zoom: geo.area.zoom });
  const [pinMode, setPinMode] = useState(false);
  const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "tiles-error" | "no-webgl">("loading");
  const [showLegend, setShowLegend] = useState(true);
  useEffect(() => {
    if (window.innerWidth < 768) setShowLegend(false);
  }, []);

  // search
  const [results, setResults] = useState<RealPlace[]>([]);
  const [resultsLabel, setResultsLabel] = useState("");
  // route
  const [routeFrom, setRouteFrom] = useState<string>("");
  const [routeTo, setRouteTo] = useState<string>("");
  const [routeMode, setRouteMode] = useState<TravelMode>("driving");
  const [routeRes, setRouteRes] = useState<RouteResult | null>(null);
  const [routeBusy, setRouteBusy] = useState(false);
  // alibi
  const [alibiSuspect, setAlibiSuspect] = useState(data.suspects[0].id);
  const windowLen = minutesBetween(geo.window.from, geo.window.to);
  const [cutoff, setCutoff] = useState(windowLen);

  const flyKey = useRef(0);
  const flyTo = useCallback((f: Omit<FlyRequest, "key">) => setFly({ ...f, key: ++flyKey.current }), []);

  const locations = useMemo(() => geo.locations.filter((l) => isMet(l, flags)), [geo.locations, flags]);
  const markersRec = room.list<MarkerData>("marker");

  /* ---------------- place registry (for routes & board) ---------------- */
  const places = useMemo(() => {
    const m = new Map<string, { label: string; position: LngLat; sub?: string }>();
    locations.forEach((l) => m.set(`case:${l.id}`, { label: l.name, position: l.position, sub: l.caseAddress }));
    markersRec.forEach((r) => m.set(`marker:${r.id}`, { label: r.data.name, position: r.data.position, sub: r.data.address }));
    if (sel?.type === "result") m.set(`result:${sel.place.id}`, { label: sel.place.name, position: sel.place.position, sub: sel.place.address });
    return m;
  }, [locations, markersRec, sel]);

  const selKey = sel ? (sel.type === "result" ? `result:${sel.place.id}` : `${sel.type}:${sel.id}`) : null;

  /* ---------------- share my selection with the team ---------------- */
  useEffect(() => {
    if (!room.shared) return;
    const p = selKey ? places.get(selKey) : undefined;
    if (p && selKey) room.upsert<SelectionData>("selection", room.me.id, { ref: selKey, label: p.label, position: p.position });
    else room.remove("selection", room.me.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selKey, room.shared]);

  const select = (s: Sel, zoom = true) => {
    setSel(s);
    setPinMode(false);
    const key = s ? (s.type === "result" ? `result:${s.place.id}` : `${s.type}:${s.id}`) : null;
    const pos = s?.type === "result" ? s.place.position : key ? places.get(key)?.position : undefined;
    if (zoom && pos) flyTo({ position: pos, zoom: 15 });
  };

  /* ---------------- alibi data ---------------- */
  const alibi = geo.alibis.find((a) => a.suspectId === alibiSuspect);
  const claims = (alibi?.claims ?? []).filter((c) => isMet(c, flags));
  const observations = (alibi?.observations ?? []).filter((o) => isMet(o, flags)).sort((a, b) => a.at.localeCompare(b.at));
  const cutoffAt = addMinutes(geo.window.from, cutoff);
  const shownObs = observations.filter((o) => o.at <= cutoffAt);
  const locById = (id: string) => geo.locations.find((l) => l.id === id);

  /* ---------------- map markers ---------------- */
  const mapMarkers = useMemo<MapMarker[]>(() => {
    const out: MapMarker[] = [];
    const alibiMode = tab === "alibi";
    const involved = new Set([...claims.map((c) => c.locationId), ...shownObs.map((o) => o.locationId)]);
    const withObs = new Set(alibiMode ? shownObs.map((o) => o.locationId) : []);
    for (const l of locations) {
      if (!filters.has(l.kind) || withObs.has(l.id)) continue;
      out.push({ id: `case:${l.id}`, position: l.position, kind: l.kind, title: l.name, selected: selKey === `case:${l.id}`, dimmed: alibiMode && !involved.has(l.id) });
    }
    for (const r of markersRec) {
      if (!filters.has(r.data.kind)) continue;
      out.push({ id: `marker:${r.id}`, position: r.data.position, kind: r.data.kind, title: `${r.data.name} (tilføjet af ${r.authorName})`, selected: selKey === `marker:${r.id}`, dimmed: alibiMode });
    }
    if (tab === "search")
      for (const p of results) out.push({ id: `result:${p.id}`, position: p.position, kind: "result", title: `${p.name} – virkeligt sted`, selected: selKey === `result:${p.id}` });
    if (sel?.type === "result" && tab !== "search") out.push({ id: `result:${sel.place.id}`, position: sel.place.position, kind: "result", title: sel.place.name, selected: true });
    if (alibiMode) {
      claims.forEach((c) => {
        const l = locById(c.locationId);
        if (l) out.push({ id: `claim:${c.id}`, position: l.position, kind: "claim", title: `Påstand: ${c.label}` });
      });
      const perLoc = new Map<string, number>();
      shownObs.forEach((o, i) => {
        const l = locById(o.locationId);
        if (!l) return;
        const k = perLoc.get(l.id) ?? 0;
        perLoc.set(l.id, k + 1);
        const ang = k * 1.9;
        const r = k === 0 ? 0 : 0.00028 * Math.sqrt(k);
        out.push({
          id: `obs:${o.id}`,
          position: [l.position[0] + Math.cos(ang) * r * 1.8, l.position[1] + Math.sin(ang) * r],
          kind: "suspect",
          color: "#7c4ddb",
          badge: String(i + 1),
          title: `${i + 1}. ${formatEventTime(o.at)} – ${o.text}`,
        });
      });
    }
    if (room.shared) {
      const online = new Map(room.peers.map((p) => [p.id, p]));
      for (const s of room.list<SelectionData>("selection")) {
        const p = online.get(s.author);
        if (!p) continue;
        out.push({ id: `peer:${p.id}`, position: s.data.position, kind: "peer", color: p.color, badge: p.name, title: `${p.name} kigger på ${s.data.label}` });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations, markersRec, results, filters, selKey, tab, claims.length, shownObs.length, alibiSuspect, room.records, room.peers]);

  const mapLines = useMemo<MapLine[]>(() => {
    const out: MapLine[] = [];
    if (routeRes) out.push({ id: "route", coordinates: routeRes.geometry, color: routeRes.mode === "driving" ? "#2563eb" : "#0d9488", width: 5, dashed: routeRes.estimated === "straight-line" });
    if (tab === "alibi" && shownObs.length > 1) {
      const pts = shownObs.map((o) => locById(o.locationId)?.position).filter((p): p is LngLat => Boolean(p));
      out.push({ id: "trace", coordinates: pts, color: "#7c4ddb", dashed: true, width: 3 });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeRes, tab, shownObs.length, alibiSuspect]);

  /* ---------------- actions ---------------- */
  const onMarkerClick = (id: string) => {
    const [t, ...rest] = id.split(":");
    const ref = rest.join(":");
    if (t === "case") select({ type: "case", id: ref }, false);
    else if (t === "marker") select({ type: "marker", id: ref }, false);
    else if (t === "result") {
      const p = results.find((r) => r.id === ref) ?? (sel?.type === "result" ? sel.place : undefined);
      if (p) select({ type: "result", place: p }, false);
    } else if (t === "obs") {
      const o = observations.find((x) => x.id === ref);
      if (o) select({ type: "case", id: o.locationId }, false);
    } else if (t === "claim") {
      const c = claims.find((x) => x.id === ref);
      if (c) select({ type: "case", id: c.locationId }, false);
    }
  };

  const addMarker = (m: MarkerData, label: string) => {
    const id = uid();
    room.upsert<MarkerData>("marker", id, m);
    logActivity({ type: "map", text: `Kort: markerede ${label}` });
    setSel({ type: "marker", id });
    return id;
  };

  const onMapClick = (p: LngLat) => {
    if (!pinMode) return;
    setPinMode(false);
    addMarker({ kind: "important", name: "Kortnål", position: p, origin: "pin", note: "", links: [] }, "en kortnål");
  };

  const addResult = (place: RealPlace) =>
    addMarker({ kind: "poi", name: place.name, address: place.address, category: place.category, position: place.position, origin: "osm", osmId: place.id, note: "", links: [] }, place.name);

  const addToBoard = (key: string) => {
    const p = places.get(key);
    if (!p) return;
    const [t, ...rest] = key.split(":");
    const ref = rest.join(":");
    const origin: BoardNode["origin"] = t === "case" ? "case" : markersRec.find((m) => m.id === ref)?.data.origin ?? "pin";
    const n = board.nodes.length;
    const node: BoardNode = { id: uid(), type: "location", refId: ref, origin, text: p.label, subtitle: p.sub, x: 60 + (n % 5) * 210, y: 90 + Math.floor(n / 5) * 270 };
    setBoard({ ...board, nodes: [...board.nodes, node] }, `Tavle: tilføjede stedet ${p.label}`);
  };
  const onBoard = (key: string) => {
    const ref = key.split(":").slice(1).join(":");
    return board.nodes.some((n) => n.type === "location" && n.refId === ref);
  };

  const startRoute = (key: string, end: "from" | "to") => {
    if (end === "from") setRouteFrom(key);
    else setRouteTo(key);
    setRouteRes(null);
    setTab("route");
    setSel(null);
  };

  const runRoute = async () => {
    const a = places.get(routeFrom);
    const b = places.get(routeTo);
    if (!a || !b) return;
    setRouteBusy(true);
    try {
      const r = await calcRoute(a.position, b.position, routeMode);
      setRouteRes(r);
      const xs = r.geometry.map((c) => c[0]);
      const ys = r.geometry.map((c) => c[1]);
      flyTo({ bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
    } finally {
      setRouteBusy(false);
    }
  };

  const styleUrl = mapConfig.styles.find((s) => s.id === styleId)?.url ?? mapConfig.styles[0].url;

  /* ---------------- render ---------------- */
  let panel: React.ReactNode;
  const detailActions = (key: string) => ({
    onBack: () => setSel(null),
    onRouteFrom: () => startRoute(key, "from"),
    onRouteTo: () => startRoute(key, "to"),
    onAddToBoard: () => addToBoard(key),
    onOpenItem: ui.openItem,
    onBoard: onBoard(key),
  });

  if (sel?.type === "case") {
    const loc = geo.locations.find((l) => l.id === sel.id);
    if (loc) panel = <CaseLocationDetails loc={loc} data={data} flags={flags} discovered={progress.discovered} a={detailActions(`case:${loc.id}`)} />;
  } else if (sel?.type === "marker") {
    panel = <MarkerDetails id={sel.id} data={data} discovered={progress.discovered} a={{ ...detailActions(`marker:${sel.id}`), onDeleted: () => setSel(null) }} />;
  } else if (sel?.type === "result") {
    const key = `result:${sel.place.id}`;
    panel = <ResultDetails place={sel.place} onAdd={() => addResult(sel.place)} a={{ onBack: () => setSel(null), onRouteFrom: () => startRoute(key, "from"), onRouteTo: () => startRoute(key, "to") }} />;
  }

  if (!panel) {
    if (tab === "places") panel = <PlacesTab locations={locations} markers={markersRec} onSelect={select} />;
    else if (tab === "search")
      panel = (
        <SearchTab
          countryCode={geo.area.countryCode}
          areaBounds={geo.area.bounds}
          view={view}
          results={results}
          label={resultsLabel}
          onResults={(r, l) => {
            setResults(r);
            setResultsLabel(l);
            if (r.length) {
              const xs = r.map((p) => p.position[0]);
              const ys = r.map((p) => p.position[1]);
              if (r.length === 1) flyTo({ position: r[0].position, zoom: 16 });
              else flyTo({ bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
            }
          }}
          onSelect={(p) => select({ type: "result", place: p })}
        />
      );
    else if (tab === "alibi")
      panel = (
        <AlibiTab
          suspectId={alibiSuspect}
          onSuspect={(id) => {
            setAlibiSuspect(id);
            setCutoff(windowLen);
          }}
          claims={claims}
          observations={observations}
          cutoff={cutoff}
          windowLen={windowLen}
          windowFrom={geo.window.from}
          onCutoff={setCutoff}
          onLocate={(locId) => select({ type: "case", id: locId })}
        />
      );
    else
      panel = (
        <RouteTab
          places={places}
          from={routeFrom}
          to={routeTo}
          mode={routeMode}
          result={routeRes}
          busy={routeBusy}
          onFrom={(v) => { setRouteFrom(v); setRouteRes(null); }}
          onTo={(v) => { setRouteTo(v); setRouteRes(null); }}
          onMode={(m) => { setRouteMode(m); setRouteRes(null); }}
          onRun={runRoute}
          onClear={() => setRouteRes(null)}
        />
      );
  }

  const TABS: { id: Tab; label: string; icon: typeof Search; hint: string }[] = [
    { id: "places", label: "Steder", icon: MapPinned, hint: "Tryk på et sted i listen eller på kortet for at se beviser, personer og tidspunkter." },
    { id: "search", label: "Søg", icon: Search, hint: "Find virkelige adresser og steder i området, og tilføj dem til efterforskningen." },
    { id: "alibi", label: "Alibi", icon: Scale, hint: "Vælg en person. Sammenlign det, personen siger, med det, der er dokumenteret." },
    { id: "route", label: "Ruter", icon: RouteIcon, hint: "Vælg to steder og se, hvor lang tid turen tager i bil eller til fods." },
  ];

  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col lg:flex-row">
      {/* ---------- side panel ---------- */}
      <aside className="order-2 flex h-[48dvh] min-h-0 flex-col border-t border-ink-700 bg-ink-900 lg:order-1 lg:h-auto lg:w-[400px] lg:shrink-0 lg:border-t-0 lg:border-r">
        <div className="border-b border-ink-700 px-4 pt-3 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] tracking-[0.2em] text-signal-400 uppercase">09 · Efterforskningskort</div>
              <h1 className="text-[15px] font-semibold text-ink-50">{geo.area.areaName}</h1>
            </div>
            {room.shared && (
              <Badge tone="green">
                <Users size={11} /> {room.peers.length + 1}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-[12.5px] leading-snug text-ink-200">Se hvor tingene skete, hvem der var hvor, og hvor lang tid turen tager.</p>
          <details className="mt-1 text-[11px] leading-snug text-ink-400">
            <summary className="cursor-pointer py-0.5 hover:text-ink-200">Fiktiv sag – virkelige steder er kun kulisse</summary>
            <p className="mt-1">
              Virkelige steder bruges som kulisse og har ingen forbindelse til de skildrede hændelser. Personer, private adresser og virksomheder i sagen er opdigtede.
            </p>
          </details>
        </div>
        <div role="tablist" aria-label="Kortværktøjer" className="grid grid-cols-4 border-b border-ink-700">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id && !sel}
              onClick={() => {
                setTab(t.id);
                setSel(null);
              }}
              title={t.hint}
              className={cx("focus-ring flex min-h-11 items-center justify-center gap-1.5 py-2.5 text-xs font-medium", tab === t.id && !sel ? "bg-ink-800 text-ink-50 shadow-[inset_0_-2px_0_var(--color-signal-500)]" : "text-ink-400 hover:text-ink-200")}
            >
              <t.icon size={13} /> {t.label}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {!sel && (
            <p className="border-b border-ink-800 bg-ink-850/60 px-4 py-2 text-[12px] leading-snug text-ink-300" data-testid="map-tab-hint">
              {TABS.find((t) => t.id === tab)?.hint}
            </p>
          )}
          {panel}
        </div>
      </aside>

      {/* ---------- map ---------- */}
      <section className="relative order-1 min-h-0 flex-1 lg:order-2" aria-label="Kort">
        <MapView
          styleUrl={styleUrl}
          center={geo.area.center}
          zoom={geo.area.zoom}
          maxBounds={geo.area.bounds}
          outline={geo.area.outline}
          markers={mapMarkers}
          lines={mapLines}
          fly={fly}
          crosshair={pinMode}
          onMarkerClick={onMarkerClick}
          onMapClick={onMapClick}
          onView={(bounds, zoom) => setView({ bounds, zoom })}
          onStatus={setMapStatus}
        />

        {/* top-left: tools */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-2">
          <div className="pointer-events-auto flex gap-1.5">
            <MapBtn label="Sæt kortnål" active={pinMode} onClick={() => setPinMode((v) => !v)}>
              <MapPin size={14} /> <span className={pinMode ? "" : "hidden sm:inline"}>{pinMode ? "Annullér" : "Kortnål"}</span>
            </MapBtn>
            <MapBtn label="Vis gerningsstedet" onClick={() => select({ type: "case", id: geo.locations.find((l) => l.kind === "crime-scene")!.id })}>
              <Crosshair size={14} /> <span className="hidden sm:inline">Gerningssted</span>
            </MapBtn>
            <MapBtn label="Vis hele testområdet" onClick={() => flyTo({ bounds: geo.area.bounds })}>
              <Navigation size={14} /> <span className="hidden sm:inline">Område</span>
            </MapBtn>
          </div>
          <div className="pointer-events-auto w-48 rounded-[5px] sm:w-56 border border-black/10 bg-white/95 p-2 text-[12px] text-zinc-800 shadow-lg">
            <button className="flex min-h-7 w-full items-center justify-between font-semibold pointer-coarse:min-h-9" onClick={() => setShowLegend((v) => !v)} aria-expanded={showLegend}>
              <span className="flex items-center gap-1.5">
                <ListFilter size={13} /> Vis på kortet
              </span>
              <span className="text-[10px] text-zinc-500">{showLegend ? "Skjul" : "Vis"}</span>
            </button>
            {showLegend && (
              <ul className="mt-1.5 space-y-0.5">
                {MARKER_ORDER.map((k) => (
                  <li key={k}>
                    <label className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 hover:bg-zinc-100 pointer-coarse:min-h-9">
                      <input
                        type="checkbox"
                        checked={filters.has(k)}
                        onChange={() =>
                          setFilters((f) => {
                            const n = new Set(f);
                            if (n.has(k)) n.delete(k);
                            else n.add(k);
                            return n;
                          })
                        }
                        className="accent-zinc-700"
                      />
                      <span className="h-3 w-3 rounded-full border" style={{ background: MARKER_COLORS[k].fill, borderColor: MARKER_COLORS[k].ring }} />
                      {MARKER_COLORS[k].label}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* top-right: map style */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-0.5 rounded-[5px] border border-black/10 bg-white/95 p-1 text-[11px] shadow-lg sm:gap-1 sm:text-[12px]">
          <Layers size={13} className="mx-1 hidden text-zinc-500 sm:block" />
          {mapConfig.styles.map((s) => (
            <button
              key={s.id}
              onClick={() => setStyleId(s.id)}
              aria-pressed={styleId === s.id}
              className={cx("rounded px-1.5 py-1 font-medium sm:px-2 pointer-coarse:min-h-8", styleId === s.id ? "bg-zinc-800 text-white" : "text-zinc-700 hover:bg-zinc-100")}
            >
              {s.label}
            </button>
          ))}
        </div>

        {pinMode && (
          <div role="status" className="pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-center px-3">
            <div className="rounded-[5px] border border-signal-500 bg-signal-700/95 px-3 py-2 text-xs text-white shadow-lg">Tryk på kortet, hvor nålen skal stå.</div>
          </div>
        )}

        {mapStatus !== "ready" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 flex justify-center">
            <div className="pointer-events-auto flex max-w-md items-center gap-2 rounded-[5px] border border-ink-600 bg-ink-900/95 px-3 py-2 text-xs text-ink-200 shadow-lg">
              {mapStatus === "loading" ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Indlæser kort fra {mapConfig.provider} …
                </>
              ) : (
                <>
                  <AlertTriangle size={14} className="shrink-0 text-amber-cf" />
                  {mapStatus === "no-webgl"
                    ? "Din browser understøtter ikke WebGL, som kortet kræver. Sagens steder kan stadig ses i panelet."
                    : `Kortfliser kunne ikke hentes fra ${mapConfig.provider}. Tjek netværket – markører og panel virker stadig.`}
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function MapBtn({ label, active, children, ...rest }: React.ComponentProps<"button"> & { label: string; active?: boolean }) {
  return (
    <button
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={cx("flex min-h-9 items-center gap-1.5 rounded-[5px] border px-2.5 py-1.5 text-[12px] font-medium shadow-lg pointer-coarse:min-h-10 pointer-coarse:px-3", active ? "border-signal-500 bg-signal-600 text-white" : "border-black/10 bg-white/95 text-zinc-800 hover:bg-white")}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ================================================================ */
/* Tabs                                                              */
/* ================================================================ */

function PlacesTab({ locations: locs, markers, onSelect }: { locations: CaseLocation[]; markers: { id: string; data: MarkerData; authorName: string }[]; onSelect: (s: Sel) => void }) {
  return (
    <div className="p-3">
      <h2 className="px-1 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Sagens steder</h2>
      <ul className="space-y-0.5">
        {MARKER_ORDER.flatMap((k) => locs.filter((l) => l.kind === k)).map((l) => (
          <li key={l.id}>
            <button onClick={() => onSelect({ type: "case", id: l.id })} className="focus-ring flex w-full items-start gap-2.5 rounded px-2 py-2 text-left hover:bg-ink-800">
              <span className="mt-1 h-3 w-3 shrink-0 rounded-full border" style={{ background: MARKER_COLORS[l.kind].fill, borderColor: MARKER_COLORS[l.kind].ring }} />
              <span className="min-w-0">
                <span className="block text-[13px] text-ink-100">{l.name}</span>
                <span className="block truncate text-[11px] text-ink-400">{l.caseAddress}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="px-2 pt-1 text-[11px] text-ink-400">Flere steder dukker op, når du finder nye spor.</p>
      <h2 className="mt-4 px-1 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Holdets markeringer</h2>
      {markers.length === 0 ? (
        <p className="px-2 text-[12px] leading-snug text-ink-400">Ingen endnu. Find et virkeligt sted under »Søg«, eller tryk på »Kortnål« og derefter på kortet.</p>
      ) : (
        <ul className="space-y-0.5">
          {markers.map((m) => (
            <li key={m.id}>
              <button onClick={() => onSelect({ type: "marker", id: m.id })} className="focus-ring flex w-full items-start gap-2.5 rounded px-2 py-2 text-left hover:bg-ink-800">
                <span className="mt-1 h-3 w-3 shrink-0 rounded-full border" style={{ background: MARKER_COLORS[m.data.kind].fill, borderColor: MARKER_COLORS[m.data.kind].ring }} />
                <span className="min-w-0">
                  <span className="block text-[13px] text-ink-100">{m.data.name}</span>
                  <span className="block truncate text-[11px] text-ink-400">
                    {m.data.origin === "osm" ? "Virkeligt sted" : "Kortnål"} · {m.authorName}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchTab({
  countryCode, areaBounds, view, results, label, onResults, onSelect,
}: {
  countryCode: string;
  areaBounds: [number, number, number, number];
  view: { bounds: [number, number, number, number]; zoom: number };
  results: RealPlace[];
  label: string;
  onResults: (r: RealPlace[], label: string) => void;
  onSelect: (p: RealPlace) => void;
}) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<RealPlace[]>, l: string) => {
    setBusy(true);
    setError(null);
    try {
      onResults(await fn(), l);
    } catch {
      setError("Søgetjenesten svarede ikke. Prøv igen om lidt.");
      onResults([], l);
    } finally {
      setBusy(false);
    }
  };

  const tooWide = view.zoom < 12.5;

  return (
    <div className="p-3">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim().length >= 2) void run(() => searchPlaces(q.trim(), { countryCode, bounds: areaBounds }), `»${q.trim()}«`);
        }}
        className="flex gap-1.5"
      >
        <label htmlFor="map-search" className="sr-only">
          Søg efter adresse, vej eller virksomhed
        </label>
        <input
          id="map-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Adresse, vej, virksomhed …"
          className="focus-ring min-w-0 flex-1 rounded-[4px] border border-ink-600 bg-ink-850 px-3 py-2 text-[13px] text-ink-100 placeholder:text-ink-400"
        />
        <Button type="submit" variant="primary" disabled={busy || q.trim().length < 2} aria-label="Søg">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
        </Button>
      </form>
      <div className="mt-3">
        <div className="mb-1.5 text-[11px] text-ink-400">Find i det viste kortudsnit:</div>
        <div className="flex flex-wrap gap-1.5">
          {POI_CATEGORIES.map((c) => (
            <button
              key={c.id}
              disabled={busy || tooWide}
              onClick={() => run(() => searchPois(c, view.bounds), c.label.toLowerCase())}
              className="focus-ring rounded-full border border-ink-600 bg-ink-850 px-2.5 py-1 text-[11.5px] text-ink-200 hover:border-ink-400 disabled:opacity-40"
            >
              {c.label}
            </button>
          ))}
        </div>
        {tooWide && <p className="mt-1.5 text-[11px] text-amber-cf">Zoom ind på kortet for at søge efter kategorier i et område.</p>}
      </div>
      {error && <p className="mt-3 text-xs text-signal-300">{error}</p>}
      {label && !busy && (
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-[11px] text-ink-400">
            <span>
              {results.length} resultat{results.length === 1 ? "" : "er"} for {label}
            </span>
            <span>Kilde: OpenStreetMap</span>
          </div>
          <ul className="divide-y divide-ink-800">
            {results.map((p) => (
              <li key={p.id}>
                <button onClick={() => onSelect(p)} className="focus-ring flex w-full items-start gap-2.5 px-1.5 py-2 text-left hover:bg-ink-800">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-ink-400" />
                  <span className="min-w-0">
                    <span className="block text-[13px] text-ink-100">{p.name}</span>
                    <span className="block text-[11px] text-ink-400">
                      {p.category}
                      {p.address ? ` · ${p.address}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-[10.5px] leading-snug text-ink-400">
        Søgning via Nominatim og Overpass ({mapConfig.attribution}). Resultater er virkelige steder og indgår ikke i sagen, før du selv tilføjer dem.
      </p>
    </div>
  );
}

function AlibiTab({
  suspectId, onSuspect, claims, observations, cutoff, windowLen, windowFrom, onCutoff, onLocate,
}: {
  suspectId: string;
  onSuspect: (id: string) => void;
  claims: AlibiClaim[];
  observations: AlibiObservation[];
  cutoff: number;
  windowLen: number;
  windowFrom: string;
  onCutoff: (m: number) => void;
  onLocate: (locId: string) => void;
}) {
  const { data, ui } = useActiveCase();
  const room = useRoom();
  const tags = room.list<AlibiTagData>("alibiTag").filter((t) => t.data.suspectId === suspectId);
  const notes = room.list<AlibiNoteData>("alibiNote").filter((n) => n.data.suspectId === suspectId);
  const [noteText, setNoteText] = useState("");
  const [noteAt, setNoteAt] = useState("");
  const [noteLoc, setNoteLoc] = useState("");
  const cutoffAt = addMinutes(windowFrom, cutoff);
  const locName = (id: string) => data.geo.locations.find((l) => l.id === id)?.name ?? id;
  const STANCES: { id: AlibiTagData["stance"]; label: string }[] = [
    { id: "supports", label: "Støtter" },
    { id: "contradicts", label: "Modsiger" },
    { id: "unclear", label: "Uafklaret" },
  ];

  return (
    <div className="p-3">
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Vælg person">
        {data.suspects.map((s) => (
          <button
            key={s.id}
            role="radio"
            aria-checked={suspectId === s.id}
            onClick={() => onSuspect(s.id)}
            className={cx("focus-ring rounded-[4px] border p-1 text-center", suspectId === s.id ? "border-signal-500 bg-ink-800" : "border-ink-700 hover:border-ink-500")}
          >
            <Portrait id={s.portrait} />
            <span className="mt-1 block truncate text-[10.5px] text-ink-200">{s.name.split(" ")[0]}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 rounded-[3px] border border-ink-700 bg-ink-850 p-2 text-[11.5px] leading-snug text-ink-300">
        Spillet siger ikke, om en forklaring er sand – det skal du vurdere. Markér hver observation: støtter eller modsiger den det, personen siger?
      </p>

      <h3 className="mt-4 mb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Det siger personen selv</h3>
      {claims.length === 0 && <p className="text-xs text-ink-400">Ingen forklaring endnu. Afhør personen for at få den.</p>}
      <ul className="space-y-1.5">
        {claims.map((c) => (
          <li key={c.id} className="rounded-[4px] border border-dashed border-amber-cf/50 p-2 text-[12.5px]">
            <div className="text-ink-100">»{c.label}«</div>
            <button onClick={() => onLocate(c.locationId)} className="text-[11px] text-ink-400 hover:text-ink-100 hover:underline">
              {locName(c.locationId)}
            </button>
            <div className="mt-0.5 font-mono text-[10.5px] text-ink-400">
              {c.arrival ? `Ankomst ${formatEventTime(c.arrival)}` : ""}
              {c.departure ? ` · Afgang ${formatEventTime(c.departure)}` : ""} · {c.source}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between">
        <h3 className="text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Det er dokumenteret</h3>
        <span className="font-mono text-[11px] text-ink-300">til kl. {formatEventTime(cutoffAt)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={windowLen}
        step={5}
        value={cutoff}
        onChange={(e) => onCutoff(Number(e.target.value))}
        aria-label="Vis observationer frem til tidspunkt"
        className="mt-1 h-8 w-full cursor-pointer accent-[#7c4ddb]"
      />
      {observations.length > 1 && <p className="text-[11px] text-ink-400">Træk i skyderen for at følge personens spor på kortet trin for trin.</p>}
      {observations.length === 0 ? (
        <p className="mt-2 text-xs text-ink-400">Intet dokumenteret endnu. Læs beviser og dokumenter – fx kameraer, logs og telefondata – så dukker personens spor op her.</p>
      ) : (
        <ol className="mt-2 space-y-2">
          {observations.map((o, i) => {
            const hidden = o.at > cutoffAt;
            const mine = tags.find((t) => t.id === `${o.id}:${room.me.id}`)?.data.stance;
            const others = tags.filter((t) => t.data.observationId === o.id && t.author !== room.me.id);
            return (
              <li key={o.id} className={cx("rounded-[4px] border border-ink-700 bg-ink-850 p-2", hidden && "opacity-40")}>
                <div className="flex gap-2">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#7c4ddb] text-[10px] font-bold text-white">{i + 1}</span>
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <div className="font-mono text-[11px] text-ink-300">
                      {formatEventTime(o.at)}
                      {o.until ? `–${formatEventTime(o.until)}` : ""}
                      <button onClick={() => onLocate(o.locationId)} className="ml-2 font-sans text-ink-400 hover:text-ink-100 hover:underline">
                        {locName(o.locationId)}
                      </button>
                    </div>
                    <div className="text-ink-100">{o.text}</div>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 text-[10.5px]">
                      {o.sources.map((s) => {
                        const it = data.items.find((x) => x.id === s);
                        return (
                          <button key={s} onClick={() => ui.openItem(s)} className="text-signal-300 hover:underline">
                            {it?.code} {it?.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1" role="group" aria-label="Din vurdering">
                  {STANCES.map((st) => (
                    <button
                      key={st.id}
                      aria-pressed={mine === st.id}
                      onClick={() =>
                        mine === st.id
                          ? room.remove("alibiTag", `${o.id}:${room.me.id}`)
                          : room.upsert<AlibiTagData>("alibiTag", `${o.id}:${room.me.id}`, { observationId: o.id, suspectId, stance: st.id })
                      }
                      className={cx(
                        "focus-ring rounded-[3px] border px-2 py-1 text-[11px] pointer-coarse:min-h-9 pointer-coarse:px-3",
                        mine === st.id ? (st.id === "supports" ? "border-ok bg-ok/20 text-ok" : st.id === "contradicts" ? "border-signal-400 bg-signal-700/30 text-signal-300" : "border-amber-cf bg-amber-cf/15 text-amber-cf") : "border-ink-600 text-ink-400 hover:text-ink-200",
                      )}
                    >
                      {st.label}
                    </button>
                  ))}
                  {others.map((t) => (
                    <span key={t.id} className="text-[10px] text-ink-400">
                      · {t.authorName}: {STANCES.find((s) => s.id === t.data.stance)?.label.toLowerCase()}
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <h3 className="mt-4 mb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Holdets egne observationer</h3>
      {notes.map((n) => (
        <div key={n.id} className="mb-1.5 flex items-start gap-2 rounded-[3px] bg-ink-850 p-2 text-[12.5px] text-ink-200">
          <div className="flex-1">
            <span className="block text-[10px] text-ink-400">
              {n.authorName}
              {n.data.at ? ` · kl. ${n.data.at}` : ""}
              {n.data.locationRef ? ` · ${locName(n.data.locationRef)}` : ""}
            </span>
            {n.data.text}
          </div>
          {n.author === room.me.id && (
            <button onClick={() => room.remove("alibiNote", n.id)} className="text-[10px] text-ink-400 hover:text-signal-300" aria-label="Slet observation">
              Slet
            </button>
          )}
        </div>
      ))}
      <form
        className="space-y-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!noteText.trim()) return;
          room.upsert<AlibiNoteData>("alibiNote", uid(), { suspectId, text: noteText.trim(), at: noteAt || undefined, locationRef: noteLoc || undefined });
          setNoteText("");
          setNoteAt("");
        }}
      >
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={2}
          placeholder="Tilføj en observation eller et spørgsmål til alibiet …"
          aria-label="Ny observation"
          className="focus-ring w-full rounded-[4px] border border-ink-700 bg-ink-850 p-2 text-[13px] text-ink-100 placeholder:text-ink-400"
        />
        <div className="flex gap-1.5">
          <input type="time" value={noteAt} onChange={(e) => setNoteAt(e.target.value)} aria-label="Tidspunkt" className="focus-ring w-24 rounded-[4px] border border-ink-700 bg-ink-850 px-2 py-1 text-[12px] text-ink-100" />
          <select value={noteLoc} onChange={(e) => setNoteLoc(e.target.value)} aria-label="Sted" className="focus-ring min-w-0 flex-1 rounded-[4px] border border-ink-700 bg-ink-850 px-2 py-1 text-[12px] text-ink-100">
            <option value="">Intet sted</option>
            {data.geo.locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <Button type="submit" className="px-2.5 py-1 text-xs" disabled={!noteText.trim()}>
            Tilføj
          </Button>
        </div>
      </form>
    </div>
  );
}

function RouteTab({
  places, from, to, mode, result, busy, onFrom, onTo, onMode, onRun, onClear,
}: {
  places: Map<string, { label: string; position: LngLat; sub?: string }>;
  from: string;
  to: string;
  mode: TravelMode;
  result: RouteResult | null;
  busy: boolean;
  onFrom: (v: string) => void;
  onTo: (v: string) => void;
  onMode: (m: TravelMode) => void;
  onRun: () => void;
  onClear: () => void;
}) {
  const { data, flags, ui } = useActiveCase();
  const options = [...places.entries()];
  const notes = data.geo.travelNotes.filter((n) => isMet(n, flags));
  const a = places.get(from);
  const b = places.get(to);
  const select = (value: string, onChange: (v: string) => void, label: string) => (
    <label className="block">
      <span className="mb-1 block text-[11px] text-ink-400">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="focus-ring w-full rounded-[4px] border border-ink-600 bg-ink-850 px-2 py-2 text-[13px] text-ink-100">
        <option value="">Vælg sted …</option>
        {options.map(([k, p]) => (
          <option key={k} value={k}>
            {k.startsWith("case:") ? "◆ " : k.startsWith("marker:") ? "● " : "○ "}
            {p.label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="space-y-3 p-3">
      {select(from, onFrom, "Fra")}
      {select(to, onTo, "Til")}
      <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Transportform">
        {(
          [
            { id: "driving", label: "Bil", icon: Car },
            { id: "walking", label: "Til fods", icon: Footprints },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => onMode(m.id)}
            className={cx("focus-ring flex items-center justify-center gap-1.5 rounded-[4px] border py-2 text-[12.5px]", mode === m.id ? "border-ink-300 bg-ink-750 text-ink-50" : "border-ink-700 text-ink-300 hover:border-ink-500")}
          >
            <m.icon size={14} /> {m.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5">
        <Button variant="primary" className="flex-1" disabled={!a || !b || from === to || busy} onClick={onRun}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <RouteIcon size={14} />} Beregn rute
        </Button>
        {result && <Button onClick={onClear}>Ryd</Button>}
      </div>
      {a && b && !result && <p className="text-[11px] text-ink-400">Fugleflugt: {formatDistance(haversine(a.position, b.position))}</p>}
      {(!a || !b) && <p className="text-[11px] text-ink-400">Tip: Tryk på et sted på kortet, og brug knapperne til ruter der.</p>}

      {result && (
        <div className="rounded-[4px] border border-ink-600 bg-ink-850 p-3" data-testid="route-result">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-ink-50 tabular">{formatDuration(result.duration)}</span>
            <span className="text-sm text-ink-300 tabular">{formatDistance(result.distance)}</span>
          </div>
          <div className="text-[11.5px] text-ink-400">
            {result.mode === "driving" ? "Bil" : "Til fods"} · tur/retur ca. {formatDuration(result.duration * 2)}
          </div>
          <p className="mt-2 flex gap-1.5 rounded-[3px] border border-amber-cf/30 bg-amber-cf/5 p-2 text-[11px] leading-snug text-amber-cf">
            <AlertTriangle size={13} className="mt-px shrink-0" />
            {result.estimated === "osrm"
              ? "Nutidigt estimat fra OSRM/OpenStreetMap uden trafikdata. Det er ikke dokumentation for forholdene på gerningsaftenen."
              : "Ruteberegning var ikke tilgængelig. Viser fugleflugtsafstand × 1,3 med gennemsnitsfart – et groft skøn, ikke en rute."}
          </p>
        </div>
      )}

      <div>
        <h3 className="mb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Dokumenterede forhold på gerningsaftenen</h3>
        {notes.length === 0 && <p className="text-xs text-ink-400">Ingen endnu. Vejr, trafik og lignende fra sagens papirer dukker op her, når du finder dem.</p>}
        <ul className="space-y-1.5">
          {notes.map((n) => (
            <li key={n.id} className="rounded-[3px] bg-ink-850 p-2 text-[12.5px] leading-snug text-ink-200">
              {n.text}
              {n.sources.length > 0 && (
                <span className="mt-0.5 block text-[10.5px]">
                  {n.sources.map((s) => {
                    const it = data.items.find((x) => x.id === s);
                    return (
                      <button key={s} onClick={() => ui.openItem(s)} className="mr-2 text-signal-300 hover:underline">
                        {it?.code} {it?.title}
                      </button>
                    );
                  })}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10.5px] text-ink-400">Kun forhold fra sagsakterne vises her. Nutidige ruteestimater og sagens dokumentation holdes adskilt.</p>
      </div>
    </div>
  );
}
