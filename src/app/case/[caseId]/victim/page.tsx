"use client";

import { Activity, HeartPulse } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { ItemCard } from "@/components/case/ItemCard";
import { Portrait } from "@/components/visuals/Portrait";
import { PageHeader, Panel, PanelHeader } from "@/components/ui/primitives";
import { caseDayLabel } from "@/lib/format";
import { victimRole } from "@/lib/game/victimRole";


export default function VictimPage() {
  const { data, progress, ui } = useActiveCase();
  const v = data.victim;
  const role = victimRole(data.meta.crimeType);
  return (
    <>
      <PageHeader eyebrow={`03 · ${role.eyebrow}`} title={v.name} description={`${v.age} år · ${v.personal[1][1]}`} />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <Panel className="overflow-hidden">
            <div className="relative">
              <Portrait id={v.portrait} />
              {role.badge && (
                <div className="absolute top-3 left-3 rounded-[2px] bg-black/70 px-2 py-0.5 font-mono text-[10px] tracking-widest text-ink-200">{role.badge}</div>
              )}
            </div>
            <dl className="divide-y divide-ink-800 border-t border-ink-700 text-sm">
              {v.personal.map(([k, val]) => (
                <div key={k} className="px-4 py-2.5">
                  <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">{k}</dt>
                  <dd className="mt-0.5 text-ink-100">{val}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="border-signal-700/50 bg-signal-700/10 p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-signal-300 uppercase">
                <HeartPulse size={13} /> {v.causeLabel ?? "Dødsårsag"}
              </div>
              <p className="mt-2 text-sm text-ink-100">{v.causeOfDeath}</p>
            </Panel>
            <Panel className="p-4">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Fundet af</div>
              <p className="mt-2 text-sm text-ink-100">{v.foundBy}</p>
            </Panel>
          </div>
          <Panel>
            <PanelHeader title="Baggrund" />
            <div className="space-y-3 p-4 text-sm leading-relaxed text-ink-200">
              {v.background.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Sidste kendte bevægelser" icon={<Activity size={13} />} meta={caseDayLabel(data.geo.window.from)} />
            <ol className="relative space-y-4 p-5 pl-8">
              <li aria-hidden className="absolute top-6 bottom-6 left-[19px] w-px list-none bg-ink-700" />
              {v.lastKnown.map((l) => {
                const [time, ...rest] = l.split(" — ");
                return (
                  <li key={l} className="relative">
                    <span className="absolute top-1.5 -left-[17px] h-2 w-2 rounded-full border border-signal-400 bg-ink-850" />
                    <span className="font-mono text-xs text-signal-300">{time}</span>
                    <p className="text-sm text-ink-200">{rest.join(" — ")}</p>
                  </li>
                );
              })}
            </ol>
          </Panel>
          <Panel>
            <PanelHeader title="Tilknyttet materiale" />
            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
              {v.linkedItems.map((id) => {
                const item = data.items.find((i) => i.id === id)!;
                return <ItemCard key={id} item={item} compact isNew={!progress.viewed.includes(id)} relevant={progress.relevant.includes(id)} hasNote={!!progress.notes[id]} onOpen={() => ui.openItem(id)} />;
              })}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
