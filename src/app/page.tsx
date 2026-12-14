"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Archive, ArrowRight, Clock, FolderOpen, Gauge, GraduationCap, MapPin, RotateCcw, ShieldAlert } from "lucide-react";
import { CASES, REAL_CASES } from "@/data/cases";
import { useGame } from "@/lib/game/store";
import { emptyProgress, investigationProgress } from "@/lib/game/progression";
import { formatDuration, relativeTime } from "@/lib/format";
import { Logo } from "@/components/ui/Logo";
import { AccountChip } from "@/components/ui/AccountChip";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { AlphaWelcome } from "@/components/ui/AlphaWelcome";
import { Scene } from "@/components/visuals/Scene";
import { Badge, Button, Panel, PanelHeader, ProgressBar, Stat } from "@/components/ui/primitives";

const STATUS_LABEL = { not_started: "Ikke påbegyndt", active: "Under efterforskning", closed: "Afsluttet" } as const;

export default function Dashboard() {
  const { save, ready, dispatch } = useGame();
  const router = useRouter();

  const rowOf = (c: (typeof CASES)[number]) => ({ data: c, progress: save.cases[c.meta.id] ?? emptyProgress(c.meta.id) });
  // The practice case is listed on its own and never counts in the statistics.
  const rows = REAL_CASES.map(rowOf);
  const practice = CASES.filter((c) => c.meta.tutorial).map(rowOf);
  const active = rows.filter((r) => r.progress.status === "active");
  const closed = rows.filter((r) => r.progress.status === "closed");
  const totalTime = rows.reduce((n, r) => n + r.progress.playSeconds, 0);
  const activity = [...rows, ...practice]
    .flatMap((r) => r.progress.activity.map((a) => ({ ...a, caseNo: r.data.meta.number })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12);

  const today = new Date().toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-800 bg-ink-900/60">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-4 md:px-8">
          <Logo />
          <div className="flex items-center gap-5 text-xs text-ink-400">
            <span className="hidden md:inline">{today.charAt(0).toUpperCase() + today.slice(1)}</span>
            <AccountChip />
            <Badge tone="outline">Alpha</Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8">
        <div className="mb-8">
          <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Afdeling for Personfarlig Kriminalitet</div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Efterforskningsoversigt</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-300">
            Du er tilknyttet som efterforsker. Gennemgå sagsmaterialet, afhør de involverede, og indsend en slutrapport, der kan holde i retten.
          </p>
        </div>

        <AlphaWelcome />

        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Aktive sager" value={ready ? active.length : "–"} sub="Under efterforskning" icon={<FolderOpen size={14} />} />
          <Stat label="Afsluttede sager" value={ready ? closed.length : "–"} sub={`${closed.filter((r) => r.progress.score?.solved).length} opklaret`} icon={<Archive size={14} />} />
          <Stat label="Samlet spilletid" value={ready ? formatDuration(totalTime) : "–"} sub="Registreres, mens sagen er åben" icon={<Clock size={14} />} />
          <Stat
            label="Fremskridt"
            value={ready ? `${rows.length ? Math.round(rows.reduce((n, r) => n + investigationProgress(r.data, r.progress).percent, 0) / rows.length) : 0}%` : "–"}
            sub="Materiale og afhøringer gennemgået"
            icon={<Gauge size={14} />}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold tracking-[0.18em] text-ink-300 uppercase">Tilgængelige sager</h2>
              <span className="text-xs text-ink-400">{REAL_CASES.length} {REAL_CASES.length === 1 ? "sag" : "sager"} i alphaen</span>
            </div>
            {practice.map(({ data, progress }) => (
              <PracticeCard
                key={data.meta.id}
                data={data}
                progress={progress}
                onOpen={() => router.push(progress.status === "closed" ? `/case/${data.meta.id}/report` : `/case/${data.meta.id}`)}
                onReset={() => {
                  if (confirm("Start øvelsen forfra? Al fremdrift i øvelsen slettes.")) dispatch({ type: "reset", caseId: data.meta.id });
                }}
              />
            ))}
            {rows.map(({ data, progress }) => {
              const p = investigationProgress(data, progress);
              const href = `/case/${data.meta.id}`;
              return (
                <Panel key={data.meta.id} className="overflow-hidden">
                  <div className="grid md:grid-cols-[1.15fr_1fr]">
                    <Link href={href} className="group relative block overflow-hidden border-b border-ink-700 md:border-r md:border-b-0" aria-label={`Åbn ${data.meta.title}`}>
                      <Scene id={data.meta.cover} priority sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/10] h-full w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4">
                        <div className="font-mono text-[11px] tracking-[0.2em] text-signal-400">{data.meta.number}</div>
                        <div className="text-2xl font-semibold text-white">{data.meta.title}</div>
                      </div>
                      <div className="absolute top-3 left-3 rounded-[2px] border border-signal-500/60 bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] text-signal-300">
                        FORTROLIGT
                      </div>
                    </Link>
                    <div className="flex flex-col p-5">
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        <Badge tone={progress.status === "closed" ? "green" : progress.status === "active" ? "red" : "outline"}>{STATUS_LABEL[progress.status]}</Badge>
                        <Badge>{data.meta.crimeType}</Badge>
                      </div>
                      <p className="text-sm leading-relaxed text-ink-300">{data.meta.tagline}</p>
                      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                        <Fact label="Sagsnummer" value={data.meta.number} />
                        <Fact label="Forbrydelse" value={data.meta.crimeType} />
                        <Fact label="Dato" value={data.meta.date} />
                        <Fact label="Lokation" value={data.meta.location} icon={<MapPin size={11} />} />
                        <Fact
                          label="Sværhedsgrad"
                          value={
                            <span className="flex items-center gap-2">
                              <span className="flex gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <span key={i} className={`h-2 w-2 rounded-[1px] ${i < data.meta.difficulty ? "bg-signal-500" : "bg-ink-600"}`} />
                                ))}
                              </span>
                              {data.meta.difficultyLabel}
                            </span>
                          }
                        />
                        <Fact label="Estimeret tid" value={data.meta.estimatedTime} />
                      </dl>
                      {progress.status !== "not_started" && (
                        <div className="mt-4">
                          <div className="mb-1.5 flex justify-between text-xs text-ink-400">
                            <span>Fremskridt</span>
                            <span className="tabular">
                              {p.percent}% · {formatDuration(progress.playSeconds)}
                            </span>
                          </div>
                          <ProgressBar value={p.percent} />
                        </div>
                      )}
                      <div className="mt-5 flex flex-wrap gap-2 pt-1 md:mt-auto">
                        <Button variant="primary" onClick={() => router.push(progress.status === "closed" ? `${href}/report` : href)}>
                          {progress.status === "not_started" ? "Start efterforskning" : progress.status === "active" ? "Fortsæt efterforskning" : "Se opklaring"}
                          <ArrowRight size={15} />
                        </Button>
                        {progress.status !== "not_started" && (
                          <Button
                            variant="ghost"
                            onClick={() => {
                              if (confirm("Nulstil al fremdrift i denne sag? Noter, tavle og rapport slettes.")) dispatch({ type: "reset", caseId: data.meta.id });
                            }}
                          >
                            <RotateCcw size={14} /> Nulstil
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Panel>
              );
            })}
            <div className="mt-4 flex items-start gap-3 rounded-md border border-ink-800 bg-ink-900/60 p-4 text-xs leading-relaxed text-ink-400">
              <ShieldAlert size={16} className="mt-0.5 shrink-0 text-ink-400" />
              Alle personer, virksomheder og hændelser i CASEFILE er fiktive. Ligheder med virkelige personer er tilfældige.
            </div>
          </section>

          <aside>
            <Panel className="h-full">
              <PanelHeader title="Seneste aktiviteter" icon={<Activity size={13} />} />
              {!ready ? null : activity.length === 0 ? (
                <div className="p-6 text-center text-sm text-ink-400">Ingen aktivitet endnu. Start en efterforskning for at komme i gang.</div>
              ) : (
                <ol className="divide-y divide-ink-800">
                  {activity.map((a, i) => (
                    <li key={i} className="flex gap-3 px-4 py-3">
                      <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${a.type === "unlock" ? "bg-signal-500" : a.type === "report" ? "bg-ok" : "bg-ink-500"}`} />
                      <div className="min-w-0">
                        <div className="text-[13px] leading-snug text-ink-200">{a.text}</div>
                        <div className="mt-0.5 font-mono text-[10.5px] text-ink-400">
                          {a.caseNo} · {relativeTime(a.at)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function PracticeCard({
  data,
  progress,
  onOpen,
  onReset,
}: {
  data: (typeof CASES)[number];
  progress: ReturnType<typeof emptyProgress>;
  onOpen: () => void;
  onReset: () => void;
}) {
  const p = investigationProgress(data, progress);
  return (
    <div className="mb-4 flex flex-col gap-4 rounded-md border border-dashed border-ink-600 bg-ink-900/60 p-4 sm:flex-row sm:items-center" data-testid="practice-card">
      <Link href={`/case/${data.meta.id}`} className="group relative block shrink-0 overflow-hidden rounded-[4px] sm:w-44" aria-label={`Åbn øvelsen ${data.meta.title}`}>
        <Scene id={data.meta.cover} sizes="176px" className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-signal-400 uppercase">
            <GraduationCap size={14} /> Ny her? Øvelsessag
          </span>
          <Badge tone="outline">Valgfri</Badge>
          {progress.status !== "not_started" && <Badge tone={progress.status === "closed" ? "green" : "red"}>{STATUS_LABEL[progress.status]}</Badge>}
        </div>
        <div className="mt-1 text-lg font-semibold text-ink-50">{data.meta.title}</div>
        <p className="mt-1 text-sm leading-relaxed text-ink-300">
          En kort og nem sag, hvor en guide viser dig, hvordan spillet virker. {data.meta.estimatedTime}. Hints er gratis, og øvelsen tæller ikke med i din statistik.
        </p>
        {progress.status === "active" && (
          <div className="mt-2 max-w-sm">
            <ProgressBar value={p.percent} />
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant={progress.status === "not_started" ? "primary" : "ghost"} onClick={onOpen} data-testid="practice-start">
          {progress.status === "not_started" ? "Prøv øvelsen" : progress.status === "active" ? "Fortsæt øvelsen" : "Se opklaring"}
          <ArrowRight size={15} />
        </Button>
        {progress.status !== "not_started" && (
          <Button variant="ghost" onClick={onReset} aria-label="Start øvelsen forfra">
            <RotateCcw size={14} />
          </Button>
        )}
      </div>
    </div>
  );
}

function Fact({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
        {icon}
        {label}
      </dt>
      <dd className="mt-0.5 text-ink-100">{value}</dd>
    </div>
  );
}
