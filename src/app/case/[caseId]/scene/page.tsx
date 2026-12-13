"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { ItemCard } from "@/components/case/ItemCard";
import { Scene } from "@/components/visuals/Scene";
import { PageHeader, Panel, PanelHeader, cx } from "@/components/ui/primitives";

/** Floor plan coordinates for each zone (viewBox 600×380). */
const PLAN: Record<string, { x: number; y: number; w: number; h: number }> = {
  study: { x: 330, y: 40, w: 230, h: 170 },
  terrace: { x: 330, y: 210, w: 230, h: 40 },
  safe: { x: 470, y: 50, w: 80, h: 50 },
  desk: { x: 370, y: 110, w: 120, h: 60 },
  hall: { x: 40, y: 140, w: 170, h: 110 },
};

export default function ScenePage() {
  const { data, progress, ui } = useActiveCase();
  const [zone, setZone] = useState(data.scene.zones[0].id);
  const current = data.scene.zones.find((z) => z.id === zone)!;

  return (
    <>
      <PageHeader eyebrow="02 · Gerningssted" title="Strandvejen 214" description={data.scene.address} />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Plantegning – stueetage" icon={<MapPin size={13} />} meta="Klik på et område" />
            <div className="p-4">
              <svg viewBox="0 0 600 380" className="w-full rounded border border-ink-700 bg-ink-950">
                <defs>
                  <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#252a31" strokeWidth="2" />
                  </pattern>
                </defs>
                {/* outer walls */}
                <rect x="30" y="30" width="540" height="230" fill="url(#hatch)" stroke="#6b737e" strokeWidth="3" />
                {/* rooms */}
                <rect x="40" y="40" width="170" height="90" fill="#121418" stroke="#4a515b" />
                <text x="125" y="90" textAnchor="middle" fontSize="11" fill="#6b737e" fontFamily="monospace">KØKKEN</text>
                <rect x="210" y="40" width="110" height="210" fill="#121418" stroke="#4a515b" />
                <text x="265" y="150" textAnchor="middle" fontSize="11" fill="#6b737e" fontFamily="monospace">STUE</text>
                {/* glass C */}
                <circle cx="265" cy="175" r="4" fill="#e3b72f" />
                {/* garden */}
                <rect x="30" y="270" width="540" height="100" fill="#0e1410" stroke="#24302a" />
                <text x="300" y="345" textAnchor="middle" fontSize="11" fill="#3e5a48" fontFamily="monospace">HAVE · MOD ØRESUND</text>
                {/* front door */}
                <rect x="20" y="180" width="12" height="40" fill="#c8323a" />
                <text x="12" y="170" fontSize="9" fill="#8f97a2" fontFamily="monospace">HOVEDDØR</text>
                {data.scene.zones.map((z) => {
                  const r = PLAN[z.id];
                  const active = z.id === zone;
                  return (
                    <g key={z.id} onClick={() => setZone(z.id)} className="cursor-pointer">
                      <rect
                        x={r.x}
                        y={r.y}
                        width={r.w}
                        height={r.h}
                        fill={active ? "rgba(200,50,58,0.18)" : "rgba(255,255,255,0.03)"}
                        stroke={active ? "#e0525a" : "#6b737e"}
                        strokeWidth={active ? 2 : 1}
                        strokeDasharray={z.id === "study" || z.id === "hall" ? undefined : "4 3"}
                      />
                      <text x={r.x + 8} y={r.y + 16} fontSize="11" fill={active ? "#f08a8f" : "#b9bfc7"} fontFamily="Inter, sans-serif" fontWeight={600}>
                        {z.name.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
                {/* body marker */}
                <circle cx="500" cy="160" r="6" fill="#e3b72f" />
                <text x="510" y="164" fontSize="9" fill="#e3b72f" fontFamily="monospace">1</text>
              </svg>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data.scene.zones.map((z) => (
                  <button
                    key={z.id}
                    onClick={() => setZone(z.id)}
                    className={cx(
                      "focus-ring rounded-[4px] border px-2.5 py-1 text-xs",
                      z.id === zone ? "border-signal-600 bg-signal-700/25 text-signal-300" : "border-ink-700 text-ink-300 hover:border-ink-500",
                    )}
                  >
                    {z.name}
                  </button>
                ))}
              </div>
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Gerningsstedsbeskrivelse" />
            <div className="space-y-3 p-4 text-sm leading-relaxed text-ink-200">
              {data.scene.description.map((d) => (
                <p key={d}>{d}</p>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title={current.name} meta={`${current.items.length} spor`} />
            <div className="p-4">
              <p className="mb-4 text-sm text-ink-300">{current.description}</p>
              {current.markers && (
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {current.markers.map((m) => (
                    <span key={m} className="rounded-[3px] bg-amber-cf/15 px-2 py-0.5 font-mono text-[11px] text-amber-cf">
                      {m}
                    </span>
                  ))}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {current.items.map((id) => {
                  const item = data.items.find((i) => i.id === id)!;
                  return (
                    <ItemCard
                      key={id}
                      item={item}
                      isNew={!progress.viewed.includes(id)}
                      relevant={progress.relevant.includes(id)}
                      hasNote={!!progress.notes[id]}
                      onOpen={() => ui.openItem(id)}
                    />
                  );
                })}
              </div>
            </div>
          </Panel>
          <Panel className="overflow-hidden">
            <Scene id="study" />
            <div className="border-t border-ink-700 px-4 py-2 text-xs text-ink-400">Oversigtsfoto · arbejdsværelset (E-01)</div>
          </Panel>
        </div>
      </div>
    </>
  );
}
