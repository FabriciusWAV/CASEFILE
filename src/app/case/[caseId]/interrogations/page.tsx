"use client";

import Link from "next/link";
import { ArrowRight, Mic } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { interrogationStatus } from "@/lib/game/progression";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, PageHeader, Panel, ProgressBar, cx } from "@/components/ui/primitives";

export default function InterrogationsPage() {
  const { data, flags, progress } = useActiveCase();
  const asked = new Set(progress.askedQuestions);
  const base = `/case/${data.meta.id}`;
  return (
    <>
      <PageHeader
        eyebrow="07 · Afhøringer"
        title="Afhøringsrum"
        description="Vælg en person og stil dine spørgsmål. Når du finder nyt materiale, dukker der nye spørgsmål op – kig efter det røde mærke »Nye spørgsmål«. Alt, der bliver sagt, gemmes, så du kan læse det igen."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {data.interrogations.map((inter) => {
          const s = data.suspects.find((x) => x.id === inter.suspectId)!;
          const st = interrogationStatus(inter, flags, asked);
          return (
            <Link key={s.id} href={`${base}/interrogations/${s.id}`} className="focus-ring group">
              <Panel className="flex h-full overflow-hidden transition-colors group-hover:border-ink-500">
                <div className="w-32 shrink-0 border-r border-ink-700 sm:w-40">
                  <Portrait id={s.portrait} />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-ink-50">{s.name}</div>
                      <div className="text-xs text-ink-400">{s.role}</div>
                    </div>
                    <Badge tone={st.label === "Nye spørgsmål" ? "red" : st.label === "Ikke påbegyndt" ? "outline" : "neutral"}>{st.label}</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
                    <Mic size={12} /> {inter.room}
                  </div>
                  <div className="mt-auto pt-4">
                    <div className="mb-1.5 flex justify-between text-[11px] text-ink-400">
                      <span>{st.asked} spørgsmål stillet</span>
                      <span className={cx("tabular", st.available - st.asked > 0 ? "font-medium text-ink-100" : "")}>
                        {st.available - st.asked > 0 ? `${st.available - st.asked} klar til at stille` : st.available < st.total ? "Låst indtil videre" : "Alle stillet"}
                      </span>
                    </div>
                    <ProgressBar value={(st.asked / st.total) * 100} />
                    <div className="mt-3 flex items-center gap-1 text-xs font-medium text-signal-400">
                      {st.asked === 0 ? "Start afhøring" : st.available > st.asked ? "Fortsæt afhøring" : "Læs afhøringen igen"} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </Panel>
            </Link>
          );
        })}
      </div>
    </>
  );
}
