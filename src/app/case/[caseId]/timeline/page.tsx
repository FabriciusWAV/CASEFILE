"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, MessageCircleQuestion, MoveHorizontal } from "lucide-react";
import type { TimelineCategory, TimelineEvent } from "@/types/case";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { visibleTimeline } from "@/lib/game/progression";
import { Badge, Button, ButtonLink, EmptyState, PageHeader, Panel, PanelHeader, cx } from "@/components/ui/primitives";
import { caseDayLabel, caseMinutes } from "@/lib/format";

const minutesToKey = (min: number) => new Date(min * 60000).toISOString().slice(0, 16);

const CATS: TimelineCategory[] = ["Offer", "Bevægelse", "Kommunikation", "Overvågning", "Teknik", "Fund"];
const CAT_COLOR: Record<TimelineCategory, string> = {
  Offer: "#e0525a",
  Bevægelse: "#b9bfc7",
  Kommunikation: "#6aa5e8",
  Overvågning: "#c9a14a",
  Teknik: "#8fc59f",
  Fund: "#f08a8f",
};

export default function TimelinePage() {
  const { data, flags, ui, progress } = useActiveCase();
  const events = visibleTimeline(data, flags);
  const [cats, setCats] = useState<Set<TimelineCategory>>(new Set(CATS));
  const [person, setPerson] = useState<string>("alle");
  const [showClaims, setShowClaims] = useState(true);

  const lanes = useMemo(() => laneWindow(events, data.geo.window), [events, data.geo.window]);
  const people = [{ id: data.victim.portrait as string, name: data.victim.name }, ...data.suspects.map((s) => ({ id: s.id, name: s.name }))];

  const filtered = useMemo(
    () =>
      events.filter(
        (e) => cats.has(e.category) && (person === "alle" || e.people.includes(person)) && (showClaims || e.kind === "verified"),
      ),
    [events, cats, person, showClaims],
  );

  const byDay = useMemo(() => {
    const m = new Map<string, TimelineEvent[]>();
    filtered.forEach((e) => {
      const d = e.at.slice(0, 10);
      m.set(d, [...(m.get(d) ?? []), e]);
    });
    return [...m.entries()];
  }, [filtered]);

  const toggleCat = (c: TimelineCategory) =>
    setCats((prev) => {
      const n = new Set(prev);
      if (n.has(c)) n.delete(c);
      else n.add(c);
      return n;
    });
  const filtersActive = cats.size < CATS.length || person !== "alle" || !showClaims;
  const resetFilters = () => {
    setCats(new Set(CATS));
    setPerson("alle");
    setShowClaims(true);
  };
  const claimCount = events.filter((e) => e.kind === "claim").length;
  const base = `/case/${data.meta.id}`;

  /** Tapping a dot in the lanes jumps to the event card below. */
  const jumpTo = (id: string) => {
    const el = document.getElementById(`ev-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("ring-2", "ring-signal-400");
    setTimeout(() => el.classList.remove("ring-2", "ring-signal-400"), 1600);
  };

  return (
    <>
      <PageHeader
        eyebrow="08 · Tidslinje"
        title="Kronologi"
        description="Alle kendte tidspunkter i sagen i rækkefølge. Find steder, hvor det, folk siger, ikke passer med det, der er bevist."
      />

      {/* What the two kinds of events mean – the core idea of this page. */}
      <div className="mb-6 grid gap-2 sm:grid-cols-2" data-testid="timeline-legend">
        <div className="flex items-start gap-2.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-2.5 text-[13px] text-ink-300">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-ink-300" />
          <span>
            <span className="font-medium text-ink-100">Verificeret</span> – bekræftet af beviser eller dokumenter. Tryk på koden (fx E-19) for at se kilden.
          </span>
        </div>
        <div className="flex items-start gap-2.5 rounded-md border border-dashed border-ink-600 bg-ink-900/40 px-3 py-2.5 text-[13px] text-ink-300">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-dashed border-amber-cf" />
          <span>
            <span className="font-medium text-amber-cf">Påstand</span> – noget en person har sagt i en afhøring. Ikke bevist. Tjek den mod de verificerede.
          </span>
        </div>
      </div>

      <Panel className="mb-6">
        <PanelHeader title={`Bevægelsesspor ${caseDayLabel(minutesToKey(lanes.start)).toLowerCase()} (${clock(lanes.start)}–${clock(lanes.end)})`} meta="Hvor var hver person hvornår?" />
        <Lanes events={events} people={people} {...lanes} onPick={jumpTo} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="space-y-4 lg:sticky lg:top-16 lg:self-start">
          <Panel className="p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Vis kategorier</span>
              {filtersActive && (
                <button onClick={resetFilters} className="focus-ring -my-1 rounded px-1.5 py-1 text-[11px] text-signal-300 hover:underline">
                  Nulstil
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1" role="group" aria-label="Kategorier">
              {CATS.map((c) => {
                const on = cats.has(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleCat(c)}
                    className={cx(
                      "focus-ring flex min-h-9 items-center gap-2 rounded-full border px-3 text-[13px] lg:rounded-[4px] lg:px-2",
                      on ? "border-ink-500 bg-ink-800 text-ink-100" : "border-ink-700 text-ink-400 line-through decoration-ink-500",
                    )}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: on ? CAT_COLOR[c] : "transparent", boxShadow: `inset 0 0 0 1.5px ${CAT_COLOR[c]}` }} />
                    {c}
                  </button>
                );
              })}
            </div>
            <label className="mt-3 mb-1 block text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase" htmlFor="tl-person">
              Person
            </label>
            <select
              id="tl-person"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              aria-label="Vis bevægelser for person"
              className="focus-ring min-h-10 w-full rounded border border-ink-600 bg-ink-900 px-2 py-1.5 text-sm text-ink-100"
            >
              <option value="alle">Alle personer</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <label className="mt-2 flex min-h-10 cursor-pointer items-center gap-2 text-sm text-ink-200">
              <input type="checkbox" checked={showClaims} onChange={(e) => setShowClaims(e.target.checked)} className="h-4 w-4 accent-signal-500" />
              Vis påstande fra afhøringer{claimCount > 0 && <span className="text-ink-400">({claimCount})</span>}
            </label>
          </Panel>
          <div className="px-1 text-xs text-ink-400">
            {events.length} hændelse{events.length === 1 ? "" : "r"} afdækket
            {filtersActive && events.length > 0 && ` · ${filtered.length} vises`}.{" "}
            {progress.viewed.length < data.items.length && "Læs mere materiale for at udfylde tidslinjen."}
          </div>
        </div>

        <div>
          {events.length === 0 ? (
            <EmptyState icon={<Clock size={22} />} title="Ingen tidspunkter endnu">
              Tidslinjen fyldes ud af sig selv, når du læser beviser og dokumenter eller afhører de involverede.
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <ButtonLink href={`${base}/evidence`} variant="primary" className="min-h-10">
                  Se beviser
                </ButtonLink>
                <ButtonLink href={`${base}/interrogations`} className="min-h-10">
                  Gå til afhøringer
                </ButtonLink>
              </div>
            </EmptyState>
          ) : filtered.length === 0 ? (
            <EmptyState title="Ingen hændelser matcher filtrene.">
              Du har skjult alle hændelser med de valgte filtre.
              <div className="mt-4">
                <Button onClick={resetFilters} className="min-h-10">
                  Vis alle hændelser
                </Button>
              </div>
            </EmptyState>
          ) : (
            byDay.map(([day, evs]) => (
              <section key={day} className="mb-8">
                <div className="sticky top-12 z-10 -mx-1 mb-3 bg-ink-950/90 px-1 py-2 backdrop-blur">
                  <span className="font-mono text-xs font-semibold tracking-[0.16em] text-ink-300 uppercase">
                    {new Date(day + "T12:00").toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long" })}
                  </span>
                </div>
                <ol className="relative ml-[54px] border-l border-ink-700 sm:ml-[66px]">
                  {evs.map((e) => {
                    const sources = e.sources.filter((id) => progress.discovered.includes(id));
                    return (
                      <li key={e.id} className="relative mb-3 animate-fade-in pl-4 sm:pl-6">
                        <span className="absolute top-3 -left-[58px] w-12 text-right font-mono text-[12px] text-ink-300 tabular sm:-left-[70px] sm:w-14">{e.at.slice(11, 16)}</span>
                        <span
                          className={cx("absolute top-3.5 -left-[5px] h-2.5 w-2.5 rounded-full border-2", e.kind === "claim" ? "border-dashed bg-ink-950" : "")}
                          style={{ borderColor: CAT_COLOR[e.category], background: e.kind === "verified" ? CAT_COLOR[e.category] : undefined }}
                        />
                        <div
                          id={`ev-${e.id}`}
                          className={cx(
                            "scroll-mt-24 rounded-md border px-4 py-3 transition-shadow",
                            e.kind === "claim" ? "border-dashed border-ink-600 bg-ink-900/40" : "border-ink-700 bg-ink-850",
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            {e.kind === "claim" ? (
                              <Badge tone="amber">
                                <MessageCircleQuestion size={11} /> Påstand
                              </Badge>
                            ) : (
                              <Badge tone="outline">
                                <CheckCircle2 size={11} /> Verificeret
                              </Badge>
                            )}
                            <span className="text-[10px] font-semibold tracking-[0.12em] uppercase" style={{ color: CAT_COLOR[e.category] }}>
                              {e.category}
                            </span>
                          </div>
                          <div className="mt-1.5 text-sm font-medium text-ink-50">{e.title}</div>
                          {e.detail && <div className="mt-0.5 text-[13px] leading-relaxed text-ink-300">{e.detail}</div>}
                          {sources.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className="text-[10.5px] text-ink-400">Kilde:</span>
                              {sources.map((id) => {
                                const it = data.items.find((i) => i.id === id);
                                return (
                                  <button
                                    key={id}
                                    onClick={() => ui.openItem(id)}
                                    title={it?.title}
                                    aria-label={`Åbn ${it?.code} ${it?.title ?? ""}`}
                                    className="focus-ring min-h-7 rounded-[3px] bg-ink-750 px-2 py-0.5 font-mono text-[11px] text-ink-200 hover:bg-ink-700 pointer-coarse:min-h-9"
                                  >
                                    {it?.code}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))
          )}
        </div>
      </div>
    </>
  );
}

function laneWindow(events: TimelineEvent[], window: { from: string; to: string }) {
  // The busy part of the case night: the events inside the case window, padded a little.
  const inWin = events.filter((e) => e.at >= window.from && e.at <= window.to).map((e) => caseMinutes(e.at));
  const lo = inWin.length ? Math.min(...inWin) : caseMinutes(window.from);
  const hi = inWin.length ? Math.max(...inWin) : caseMinutes(window.to);
  const span = Math.max(60, hi - lo);
  const step = span <= 240 ? 30 : span <= 480 ? 60 : span <= 960 ? 120 : 180;
  const start = Math.floor((lo - 15) / step) * step;
  const end = Math.ceil((hi + 15) / step) * step;
  return { start, end, step };
}

function clock(min: number) {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

function Lanes({ events, people, start, end, step, onPick }: { events: TimelineEvent[]; people: { id: string; name: string }[]; start: number; end: number; step: number; onPick: (id: string) => void }) {
  const W = 1000;
  const L = 130;
  const rowH = 34;
  const toMin = caseMinutes;
  const x = (m: number) => L + ((m - start) / (end - start)) * (W - L - 20);
  const fri = events.filter((e) => toMin(e.at) >= start && toMin(e.at) <= end);
  const ticks = [];
  for (let m = start; m <= end; m += step) ticks.push(m);
  const H = people.length * rowH + 34;

  return (
    <div className="overflow-x-auto p-4" tabIndex={0} role="region" aria-label="Bevægelsesspor">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[760px]">
        {ticks.map((m) => (
          <g key={m}>
            <line x1={x(m)} x2={x(m)} y1={0} y2={H - 24} stroke="#252a31" />
            <text x={x(m)} y={H - 8} textAnchor="middle" fontSize="11" fill="#848c97" fontFamily="monospace">
              {clock(m)}
            </text>
          </g>
        ))}
        {people.map((p, i) => {
          const y = i * rowH + 18;
          const evs = fri.filter((e) => e.people.includes(p.id));
          return (
            <g key={p.id}>
              <text x={0} y={y + 4} fontSize="12" fill="#b9bfc7" fontFamily="Inter, sans-serif">
                {p.name}
              </text>
              <line x1={L} x2={W - 20} y1={y} y2={y} stroke="#1c2026" strokeWidth="10" strokeLinecap="round" />
              {evs.map((e) => (
                <g key={e.id} className="cursor-pointer" onClick={() => onPick(e.id)}>
                  <title>{`${e.at.slice(11, 16)} — ${e.title}${e.kind === "claim" ? " (påstand)" : ""}`}</title>
                  <circle
                    cx={x(toMin(e.at))}
                    cy={y}
                    r={6}
                    fill={e.kind === "claim" ? "#08090b" : CAT_COLOR[e.category]}
                    stroke={CAT_COLOR[e.category]}
                    strokeWidth={2}
                    strokeDasharray={e.kind === "claim" ? "2 2" : undefined}
                  />
                  {/* larger invisible hit area for fingers */}
                  <circle cx={x(toMin(e.at))} cy={y} r={14} fill="transparent" />
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      {fri.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-ink-400">
          <AlertTriangle size={12} /> Ingen hændelser i tidsrummet endnu. Prikkerne dukker op her, når du finder tidspunkter.
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-300" /> Verificeret
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-dashed border-ink-300" /> Påstand
          </span>
          <span>Tryk på en prik for at se hændelsen.</span>
          <span className="flex items-center gap-1 md:hidden">
            <MoveHorizontal size={12} /> Stryg for at se hele tidsrummet
          </span>
        </div>
      )}
    </div>
  );
}
