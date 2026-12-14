"use client";

import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { ItemCard } from "@/components/case/ItemCard";
import { Scene } from "@/components/visuals/Scene";
import { PageHeader, Panel, PanelHeader, cx } from "@/components/ui/primitives";
import type { ScenePlan } from "@/types/case";

export default function ScenePage() {
  const { data, progress, ui } = useActiveCase();
  const [zone, setZone] = useState(data.scene.zones[0].id);
  const current = data.scene.zones.find((z) => z.id === zone)!;

  return (
    <>
      <PageHeader eyebrow="02 · Gerningssted" title={data.scene.title} description={data.scene.address} />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader title={data.scene.plan.title} icon={<MapPin size={13} />} meta="Vælg et område" />
            <div className="p-4">
              <svg viewBox="0 0 600 380" className="w-full rounded border border-ink-700 bg-ink-950">
                <defs>
                  <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#252a31" strokeWidth="2" />
                  </pattern>
                </defs>
                {data.scene.plan.shapes.map((sh, i) => (
                  <PlanShape key={i} {...sh} />
                ))}
                {data.scene.zones.map((z) => {
                  const r = data.scene.plan.zones[z.id];
                  if (!r) return null;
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
                        strokeDasharray={r.dashed ? "4 3" : undefined}
                      />
                      <text x={r.x + 8} y={r.y + 16} fontSize="11" fill={active ? "#f08a8f" : "#b9bfc7"} fontFamily="Inter, sans-serif" fontWeight={600}>
                        {z.name.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
                {data.scene.plan.points?.map((pt, i) => (
                  <g key={i}>
                    <circle cx={pt.x} cy={pt.y} r={pt.label ? 6 : 4} fill="#e3b72f" />
                    {pt.label && (
                      <text x={pt.x + 10} y={pt.y + 4} fontSize="9" fill="#e3b72f" fontFamily="monospace">
                        {pt.label}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data.scene.zones.map((z) => {
                  const fresh = z.items.filter((id) => !progress.viewed.includes(id)).length;
                  return (
                    <button
                      key={z.id}
                      onClick={() => setZone(z.id)}
                      aria-pressed={z.id === zone}
                      className={cx(
                        "focus-ring flex min-h-9 items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-xs",
                        z.id === zone ? "border-signal-600 bg-signal-700/25 text-signal-300" : "border-ink-700 text-ink-300 hover:border-ink-500",
                      )}
                    >
                      {z.name}
                      {fresh > 0 ? (
                        <span className="rounded-[3px] bg-signal-600 px-1 text-[10px] font-semibold text-white" aria-label={`${fresh} ikke åbnet`}>
                          {fresh}
                        </span>
                      ) : (
                        z.items.length > 0 && <Check size={12} className="text-ink-400" aria-label="Alt set" />
                      )}
                    </button>
                  );
                })}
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
            <PanelHeader title={current.name} meta={`${current.items.length} spor · ${current.items.filter((id) => !progress.viewed.includes(id)).length} ikke åbnet`} />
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
            <Scene id={data.scene.photo.scene} />
            <div className="border-t border-ink-700 px-4 py-2 text-xs text-ink-400">{data.scene.photo.caption}</div>
          </Panel>
        </div>
      </div>
    </>
  );
}

const SHAPE: Record<ScenePlan["shapes"][number]["kind"], { fill: string; stroke: string; text: string }> = {
  wall: { fill: "url(#hatch)", stroke: "#6b737e", text: "#848c97" },
  room: { fill: "#121418", stroke: "#4a515b", text: "#848c97" },
  outdoor: { fill: "#0e1410", stroke: "#24302a", text: "#3e5a48" },
  water: { fill: "#0d1824", stroke: "#1f3a52", text: "#4b7397" },
  road: { fill: "#17191d", stroke: "#2d3239", text: "#5f6772" },
  door: { fill: "#c8323a", stroke: "none", text: "#8f97a2" },
};

function PlanShape({ kind, x, y, w, h, label }: ScenePlan["shapes"][number]) {
  const c = SHAPE[kind];
  const labelAt =
    kind === "door" ? { x: x - 8, y: y - 10, anchor: "start" as const, size: 9 } : kind === "outdoor" || kind === "water" ? { x: x + w / 2, y: y + h - 25, anchor: "middle" as const, size: 11 } : { x: x + w / 2, y: y + h / 2 + 5, anchor: "middle" as const, size: 11 };
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={c.fill} stroke={c.stroke} strokeWidth={kind === "wall" ? 3 : 1} />
      {label && (
        <text x={labelAt.x} y={labelAt.y} textAnchor={labelAt.anchor} fontSize={labelAt.size} fill={c.text} fontFamily="monospace">
          {label}
        </text>
      )}
    </>
  );
}
