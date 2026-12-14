"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Columns3, LayoutGrid } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { isMet } from "@/lib/game/conditions";
import { interrogationStatus } from "@/lib/game/progression";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, Button, PageHeader, Panel, cx } from "@/components/ui/primitives";
import { ScrollTable } from "@/components/ui/ScrollTable";

export default function SuspectsPage() {
  const { data, flags, progress } = useActiveCase();
  const [mode, setMode] = useState<"grid" | "compare">("grid");
  const asked = new Set(progress.askedQuestions);
  const base = `/case/${data.meta.id}`;

  return (
    <>
      <PageHeader
        eyebrow="04 · Mistænkte"
        title="Personer af interesse"
        description={data.overview.suspectsIntro}
        actions={
          <div className="flex rounded-[4px] border border-ink-700 p-0.5">
            <Button variant={mode === "grid" ? "secondary" : "ghost"} className="min-h-9 px-2.5 py-1.5 text-xs" aria-pressed={mode === "grid"} onClick={() => setMode("grid")}>
              <LayoutGrid size={14} /> Profiler
            </Button>
            <Button variant={mode === "compare" ? "secondary" : "ghost"} className="min-h-9 px-2.5 py-1.5 text-xs" aria-pressed={mode === "compare"} onClick={() => setMode("compare")}>
              <Columns3 size={14} /> Sammenlign
            </Button>
          </div>
        }
      />

      {mode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.suspects.map((s) => {
            const st = interrogationStatus(data.interrogations.find((i) => i.suspectId === s.id)!, flags, asked);
            const contra = s.contradictions.filter((c) => isMet(c, flags)).length;
            return (
              <Link key={s.id} href={`${base}/suspects/${s.id}`} className="focus-ring group overflow-hidden rounded-md border border-ink-700 bg-ink-850 transition-colors hover:border-ink-500">
                <div className="relative">
                  <Portrait id={s.portrait} className="transition-transform duration-500 group-hover:scale-[1.02]" />
                  {contra > 0 && (
                    <div className="absolute top-2 right-2">
                      <Badge tone="red" className="bg-black/70">
                        <AlertTriangle size={11} /> {contra} modsigelse{contra > 1 ? "r" : ""}
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="space-y-2 border-t border-ink-700 p-4">
                  <div>
                    <div className="font-semibold text-ink-50">{s.name}</div>
                    <div className="text-xs text-ink-400">
                      {s.age} år · {s.role}
                    </div>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-300">{s.relation}</p>
                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-400">
                    <span className="font-semibold tracking-wide text-ink-300 uppercase">Alibi: </span>
                    {s.statedAlibi}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <Badge tone={st.label === "Nye spørgsmål" ? "red" : st.label === "Ikke påbegyndt" ? "outline" : "neutral"}>{st.label}</Badge>
                    <span className="font-mono text-[10px] text-ink-400 tabular">
                      {st.asked}/{st.total} spm.
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <ScrollTable label="Sammenligning af mistænkte" fadeFrom="from-ink-850" hintClassName="px-3 pb-2 text-ink-400">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-ink-700">
                <th className="w-40 p-3 text-left text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase" />
                {data.suspects.map((s) => (
                  <th key={s.id} className="p-3 text-left align-bottom">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 overflow-hidden rounded-sm border border-ink-700">
                        <Portrait id={s.portrait} />
                      </div>
                      <div>
                        <div className="font-semibold text-ink-50">{s.name}</div>
                        <div className="text-xs font-normal text-ink-400">{s.role}</div>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <CompareRow label="Relation" cells={data.suspects.map((s) => s.relation)} />
              <CompareRow label="Muligt motiv" cells={data.suspects.map((s) => s.motive)} />
              <CompareRow label="Forklaret alibi" cells={data.suspects.map((s) => s.statedAlibi)} />
              <CompareRow
                label="Fund"
                cells={data.suspects.map((s) => {
                  const f = s.findings.filter((x) => isMet(x, flags));
                  return f.length ? (
                    <ul className="space-y-1.5">
                      {f.map((x) => (
                        <li key={x.text}>· {x.text}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-ink-400">Ingen fund endnu</span>
                  );
                })}
              />
              <CompareRow
                label="Modsigelser"
                cells={data.suspects.map((s) => {
                  const c = s.contradictions.filter((x) => isMet(x, flags));
                  return c.length ? (
                    <ul className="space-y-1.5 text-signal-300">
                      {c.map((x) => (
                        <li key={x.text}>⚠ {x.text}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-ink-400">Ingen afdækket</span>
                  );
                })}
              />
            </tbody>
          </table>
          </ScrollTable>
        </Panel>
      )}
    </>
  );
}

function CompareRow({ label, cells }: { label: string; cells: React.ReactNode[] }) {
  return (
    <tr className="border-b border-ink-800 align-top">
      <th className="p-3 text-left text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">{label}</th>
      {cells.map((c, i) => (
        <td key={i} className={cx("p-3 text-[13px] leading-relaxed text-ink-200")}>
          {c}
        </td>
      ))}
    </tr>
  );
}
