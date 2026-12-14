"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, MessageCircleQuestion } from "lucide-react";
import type { TimelineCategory, TimelineEvent } from "@/types/case";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { visibleTimeline } from "@/lib/game/progression";
import { Badge, EmptyState, PageHeader, Panel, PanelHeader, cx } from "@/components/ui/primitives";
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

  return (
    <>
      <PageHeader
        eyebrow="08 · Tidslinje"
        title="Kronologi"
        description="Tidslinjen bygges op, efterhånden som du gennemgår materialet og afhører de involverede. Påstande fra afhøringer vises stiplet – sammenhold dem med de verificerede hændelser."
      />

      <Panel className="mb-6">
        <PanelHeader title={`Bevægelsesspor ${caseDayLabel(minutesToKey(lanes.start)).toLowerCase()} (${clock(lanes.start)}–${clock(lanes.end)})`} meta="Verificerede hændelser pr. person" />
        <Lanes events={events} people={people} {...lanes} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <div className="space-y-4 lg:sticky lg:top-16 lg:self-start">
          <Panel className="p-3">
            <div className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Kategorier</div>
            <div className="space-y-1">
              {CATS.map((c) => (
                <label key={c} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm text-ink-200 hover:bg-ink-800">
                  <input type="checkbox" checked={cats.has(c)} onChange={() => toggleCat(c)} className="accent-signal-500" />
                  <span className="h-2 w-2 rounded-full" style={{ background: CAT_COLOR[c] }} />
                  {c}
                </label>
              ))}
            </div>
          </Panel>
          <Panel className="p-3">
            <div className="mb-2 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Person</div>
            <select
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              aria-label="Vis bevægelser for person"
              className="focus-ring w-full rounded border border-ink-600 bg-ink-900 px-2 py-1.5 text-sm text-ink-100"
            >
              <option value="alle">Alle personer</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-ink-200">
              <input type="checkbox" checked={showClaims} onChange={(e) => setShowClaims(e.target.checked)} className="accent-signal-500" />
              Vis påstande fra afhøringer
            </label>
          </Panel>
          <div className="px-1 text-xs text-ink-400">
            {events.length} hændelser afdækket. {progress.viewed.length < data.items.length && "Gennemgå mere materiale for at udfylde tidslinjen."}
          </div>
        </div>

        <div>
          {filtered.length === 0 ? (
            <EmptyState title="Ingen hændelser matcher filtrene." />
          ) : (
            byDay.map(([day, evs]) => (
              <section key={day} className="mb-8">
                <div className="sticky top-12 z-10 -mx-1 mb-3 bg-ink-950/90 px-1 py-2 backdrop-blur">
                  <span className="font-mono text-xs font-semibold tracking-[0.16em] text-ink-300 uppercase">
                    {new Date(day + "T12:00").toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long" })}
                  </span>
                </div>
                <ol className="relative ml-[66px] border-l border-ink-700">
                  {evs.map((e) => {
                    const sources = e.sources.filter((id) => progress.discovered.includes(id));
                    return (
                      <li key={e.id} className="relative mb-3 animate-fade-in pl-6">
                        <span className="absolute top-3 -left-[70px] w-14 text-right font-mono text-[12px] text-ink-300 tabular">{e.at.slice(11, 16)}</span>
                        <span
                          className={cx("absolute top-3.5 -left-[5px] h-2.5 w-2.5 rounded-full border-2", e.kind === "claim" ? "border-dashed bg-ink-950" : "")}
                          style={{ borderColor: CAT_COLOR[e.category], background: e.kind === "verified" ? CAT_COLOR[e.category] : undefined }}
                        />
                        <div
                          className={cx(
                            "rounded-md border px-4 py-3",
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
                            <div className="mt-2 flex flex-wrap gap-1">
                              {sources.map((id) => (
                                <button key={id} onClick={() => ui.openItem(id)} className="rounded-[3px] bg-ink-750 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-200 hover:bg-ink-700">
                                  {data.items.find((i) => i.id === id)?.code}
                                </button>
                              ))}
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

function Lanes({ events, people, start, end, step }: { events: TimelineEvent[]; people: { id: string; name: string }[]; start: number; end: number; step: number }) {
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
                <g key={e.id}>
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
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      {fri.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-ink-400">
          <AlertTriangle size={12} /> Ingen hændelser i tidsrummet endnu.
        </div>
      )}
    </div>
  );
}
