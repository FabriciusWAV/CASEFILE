"use client";

import Link from "next/link";
import { ArrowRight, CheckSquare, Fingerprint, MessagesSquare, Sparkles, Square, Users } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { interrogationStatus, investigationProgress } from "@/lib/game/progression";
import { relativeTime, signatureName } from "@/lib/format";
import { isMet } from "@/lib/game/conditions";
import { Scene } from "@/components/visuals/Scene";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, PageHeader, Panel, PanelHeader, ProgressBar } from "@/components/ui/primitives";

export default function OverviewPage() {
  const { data, progress, flags, ui } = useActiveCase();
  const base = `/case/${data.meta.id}`;
  const p = investigationProgress(data, progress);
  const asked = new Set(progress.askedQuestions);
  const unlocks = progress.activity.filter((a) => a.type === "unlock").slice(0, 6);

  const checks = data.overview.objectives.map(({ done }) =>
    done === "interviews"
      ? data.interrogations.every((i) => interrogationStatus(i, flags, asked).asked > 0)
      : done === "closed"
        ? progress.status === "closed"
        : !!done && isMet(done, flags),
  );

  return (
    <>
      <PageHeader eyebrow={`${data.meta.number} · Sagsoverblik`} title={data.meta.title} description={data.meta.tagline} />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel className="overflow-hidden">
            <div className="relative">
              <Scene id={data.meta.cover} className="aspect-[21/8] w-full" priority />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex max-w-lg flex-col justify-center p-6">
                <div className="font-mono text-[11px] tracking-[0.2em] text-signal-400">J.NR. {data.meta.journal}</div>
                <div className="mt-1 text-xl font-semibold text-white">{data.meta.location}</div>
                <div className="mt-1 text-sm text-ink-200">{data.meta.date}</div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Briefing" meta={<span className="font-mono">Intern memo</span>} />
            <div className="paper m-4 rounded-[2px] px-6 py-6 md:px-9">
              <div className="mb-4 border-b border-paper-line pb-2 font-mono text-[10.5px] tracking-wider text-paper-ink/60 uppercase">
                Fra: {data.overview.briefingFrom}
              </div>
              <div className="space-y-3 text-[14.5px] leading-relaxed">
                {data.overview.briefing.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
              <div className="mt-6 font-serif text-lg italic opacity-80" style={{ fontFamily: "'Segoe Script', 'Brush Script MT', cursive" }}>
                {signatureName(data.overview.briefingFrom)}
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Personer af interesse" icon={<Users size={13} />} />
            <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
              {data.suspects.map((s) => {
                const inter = data.interrogations.find((i) => i.suspectId === s.id)!;
                const st = interrogationStatus(inter, flags, asked);
                return (
                  <Link key={s.id} href={`${base}/suspects/${s.id}`} className="focus-ring group overflow-hidden rounded-md border border-ink-700 bg-ink-900 hover:border-ink-500">
                    <Portrait id={s.portrait} className="transition-transform duration-500 group-hover:scale-[1.03]" />
                    <div className="border-t border-ink-700 p-3">
                      <div className="text-sm font-medium text-ink-50">{s.name}</div>
                      <div className="text-xs text-ink-400">{s.role}</div>
                      <div className="mt-2">
                        <Badge tone={st.label === "Nye spørgsmål" ? "red" : st.label === "Ikke påbegyndt" ? "outline" : "neutral"}>{st.label}</Badge>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Nøgleoplysninger" />
            <dl className="divide-y divide-ink-800 text-sm">
              {data.overview.keyFacts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 px-4 py-2.5">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="text-right text-ink-100">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel>
            <PanelHeader title="Efterforskningsmål" />
            <ul className="space-y-2.5 p-4 text-sm">
              {data.overview.objectives.map(({ text: o }, i) => (
                <li key={o} className="flex gap-2.5">
                  {checks[i] ? <CheckSquare size={16} className="mt-0.5 shrink-0 text-ok" /> : <Square size={16} className="mt-0.5 shrink-0 text-ink-400" />}
                  <span className={checks[i] ? "text-ink-400 line-through decoration-ink-600" : "text-ink-200"}>{o}</span>
                </li>
              ))}
            </ul>
            <p className="px-4 pb-4 text-[11px] text-ink-400">Afkrydses, når det relevante materiale er gennemgået – ikke når du har ret.</p>
          </Panel>

          <Panel>
            <PanelHeader title="Fremskridt" meta={<span className="tabular">{p.percent}%</span>} />
            <div className="space-y-4 p-4 text-sm">
              <ProgressBar value={p.percent} />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded border border-ink-700 bg-ink-900 p-3">
                  <Fingerprint size={14} className="mb-1 text-ink-400" />
                  <div className="tabular text-lg font-semibold text-ink-50">
                    {p.viewed}/{progress.discovered.length}
                  </div>
                  <div className="text-xs text-ink-400">Materiale gennemgået</div>
                </div>
                <div className="rounded border border-ink-700 bg-ink-900 p-3">
                  <MessagesSquare size={14} className="mb-1 text-ink-400" />
                  <div className="tabular text-lg font-semibold text-ink-50">{p.asked}</div>
                  <div className="text-xs text-ink-400">Spørgsmål stillet</div>
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Nye spor" icon={<Sparkles size={13} />} />
            {unlocks.length === 0 ? (
              <p className="p-4 text-sm text-ink-400">Nye spor dukker op her, når afhøringer og dokumenter fører til nyt materiale.</p>
            ) : (
              <ul className="divide-y divide-ink-800">
                {unlocks.map((u, i) => {
                  const code = u.text.match(/[ED]-\d+/)?.[0];
                  const item = data.items.find((x) => x.code === code);
                  return (
                    <li key={i}>
                      <button onClick={() => item && ui.openItem(item.id)} className="flex w-full items-start gap-2 px-4 py-2.5 text-left text-[13px] text-ink-200 hover:bg-ink-800">
                        <ArrowRight size={13} className="mt-0.5 shrink-0 text-signal-400" />
                        <span className="flex-1">{u.text.replace("Nyt materiale tilføjet: ", "")}</span>
                        <span className="shrink-0 font-mono text-[10px] text-ink-400">{relativeTime(u.at)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
