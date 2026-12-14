"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Archive, ArrowRight, Clock, FileSearch, FolderOpen, Gauge, GraduationCap, HardDrive, MapPin, MessagesSquare, RotateCcw, ShieldAlert, Trophy, Users } from "lucide-react";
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
  const started = rows.some((r) => r.progress.status !== "not_started");
  const next = nextStep(rows, practice);

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-800 bg-ink-900/60">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-4">
          <Logo />
          <div className="flex items-center gap-3 text-xs text-ink-400 md:gap-5">
            <span className="hidden md:inline">{today.charAt(0).toUpperCase() + today.slice(1)}</span>
            <AccountChip />
            <Badge tone="outline" className="hidden sm:inline-flex">
              Alpha
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
        <section className="mb-6 md:mb-8" aria-labelledby="hero-title" data-testid="hero">
          <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Efterforskningsoversigt</div>
          <h1 id="hero-title" className="max-w-3xl text-[26px] leading-tight font-semibold tracking-tight text-ink-50 md:text-3xl">
            Opklar fiktive drabssager – som en rigtig efterforsker.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-300">
            Læs sagens materiale, afhør de mistænkte, og aflever en rapport om, hvem der gjorde det. Det hele foregår her i browseren.
          </p>

          {ready && (
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="primary" className="min-h-12 w-full px-5 text-base sm:w-auto" onClick={() => router.push(next.href)} data-testid="hero-cta">
                {next.label}
                <ArrowRight size={17} />
              </Button>
              {next.alt && (
                <Link href={next.alt.href} className="focus-ring inline-flex min-h-10 items-center justify-center rounded-[4px] px-2 text-sm text-ink-300 underline-offset-4 hover:text-ink-100 hover:underline">
                  {next.alt.label}
                </Link>
              )}
            </div>
          )}
          {ready && next.note && <p className="mt-2 text-xs text-ink-400">{next.note}</p>}

          {!started && (
            <ol className="mt-6 grid gap-2 text-sm sm:grid-cols-3" aria-label="Sådan spiller du">
              <HowStep n={1} icon={<FileSearch size={15} />} title="Undersøg" text="Spor, dokumenter og gerningssted." />
              <HowStep n={2} icon={<MessagesSquare size={15} />} title="Afhør" text="Stil spørgsmål og find huller i alibier." />
              <HowStep n={3} icon={<Trophy size={15} />} title="Afslør" text="Aflever rapporten og få point." />
            </ol>
          )}

          <div className="mt-4 flex flex-col gap-x-6 gap-y-1.5 text-xs text-ink-400 sm:flex-row sm:flex-wrap">
            <span className="flex items-start gap-1.5">
              <Users size={13} className="mt-px shrink-0" />
              <span>
                <span className="text-ink-200">Alene eller sammen:</span> inde i en sag kan du trykke »Inviter kolleger« og løse den med venner.
              </span>
            </span>
            <span className="flex items-start gap-1.5">
              <HardDrive size={13} className="mt-px shrink-0" />
              <span>
                <span className="text-ink-200">Ingen konto nødvendig:</span> din fremdrift gemmes i browseren.{" "}
                <Link href="/konto" className="text-ink-300 underline underline-offset-2 hover:text-ink-100">
                  Log ind
                </Link>{" "}
                for at gemme i skyen.
              </span>
            </span>
          </div>
        </section>

        <AlphaWelcome />

        {started && (
          <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Aktive sager" value={ready ? active.length : "–"} sub="Under efterforskning" icon={<FolderOpen size={14} />} />
            <Stat label="Afsluttede sager" value={ready ? closed.length : "–"} sub={`${closed.filter((r) => r.progress.score?.solved).length} opklaret`} icon={<Archive size={14} />} />
            <Stat label="Samlet spilletid" value={ready ? formatDuration(totalTime) : "–"} sub="Tæller, mens en sag er åben" icon={<Clock size={14} />} />
            <Stat
              label="Fremskridt"
              value={ready ? `${rows.length ? Math.round(rows.reduce((n, r) => n + investigationProgress(r.data, r.progress).percent, 0) / rows.length) : 0}%` : "–"}
              sub="Materiale og afhøringer gennemgået"
              icon={<Gauge size={14} />}
            />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-semibold tracking-[0.18em] text-ink-300 uppercase">Sager</h2>
              <span className="text-xs text-ink-400">Øvelse + {REAL_CASES.length} {REAL_CASES.length === 1 ? "sag" : "sager"}</span>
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
              const open = () => router.push(progress.status === "closed" ? `${href}/report` : href);
              const reset = () => {
                const msg =
                  progress.status === "closed"
                    ? "Spil sagen igen fra start? Noter, tavle og rapport i sagen slettes. Dit resultat bliver i din historik."
                    : "Nulstil al fremdrift i denne sag? Noter, tavle og rapport slettes.";
                if (confirm(msg)) dispatch({ type: "reset", caseId: data.meta.id });
              };
              return (
                <Panel key={data.meta.id} className="mb-4 overflow-hidden" data-testid="case-card">
                  <div className="grid md:grid-cols-[1.15fr_1fr]">
                    <Link href={href} className="group relative block overflow-hidden border-b border-ink-700 md:border-r md:border-b-0" aria-label={`Åbn ${data.meta.title}`}>
                      <Scene id={data.meta.cover} priority sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/9] h-full w-full transition-transform duration-700 group-hover:scale-[1.03] md:aspect-[16/10]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                      <div className="absolute right-4 bottom-4 left-4">
                        <div className="font-mono text-[11px] tracking-[0.2em] text-signal-300">
                          {data.meta.number} · {data.meta.crimeType}
                        </div>
                        <div className="text-2xl font-semibold text-white">{data.meta.title}</div>
                      </div>
                      <div className="absolute top-3 left-3">
                        <StatusPill status={progress.status} solved={progress.score?.solved} />
                      </div>
                    </Link>
                    <div className="flex flex-col p-4 md:p-5">
                      <dl className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                        <Fact
                          label="Sværhed"
                          value={
                            <span className="flex items-center gap-2">
                              <Difficulty level={data.meta.difficulty} />
                              {data.meta.difficultyLabel}
                            </span>
                          }
                        />
                        <Fact label="Tid" value={data.meta.estimatedTime} icon={<Clock size={11} />} />
                        <Fact label="Sted" value={data.meta.location} icon={<MapPin size={11} />} />
                      </dl>
                      <p className="text-sm leading-relaxed text-ink-300">{data.meta.tagline}</p>
                      {progress.status !== "not_started" && (
                        <div className="mt-4">
                          <div className="mb-1.5 flex justify-between text-xs text-ink-400">
                            <span>{progress.status === "closed" ? (progress.score ? `Rapport indsendt · ${progress.score.total} point` : "Rapport indsendt") : "Fremskridt"}</span>
                            <span className="tabular">
                              {p.percent}% · {formatDuration(progress.playSeconds)}
                            </span>
                          </div>
                          <ProgressBar value={p.percent} />
                        </div>
                      )}
                      <div className="mt-5 flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap md:mt-auto">
                        <Button variant={progress.status === "closed" ? "secondary" : "primary"} className="min-h-11 w-full sm:w-auto" onClick={open}>
                          {progress.status === "not_started" ? "Start efterforskning" : progress.status === "active" ? "Fortsæt efterforskning" : "Se opklaring"}
                          <ArrowRight size={15} />
                        </Button>
                        {progress.status !== "not_started" && (
                          <Button variant="ghost" className="min-h-11 w-full sm:w-auto" onClick={reset}>
                            <RotateCcw size={14} /> {progress.status === "closed" ? "Nulstil og spil igen" : "Nulstil"}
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

          <aside className={ready && activity.length === 0 ? "hidden lg:block" : undefined}>
            <Panel className="h-full">
              <PanelHeader title="Seneste aktiviteter" icon={<Activity size={13} />} />
              {!ready ? null : activity.length === 0 ? (
                <div className="p-6 text-center text-sm text-ink-400">Her kan du se, hvad du sidst har fundet. Start en sag, så dukker det op.</div>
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

type Row = { data: (typeof CASES)[number]; progress: ReturnType<typeof emptyProgress> };

/** The single recommended next action for the hero button: continue > practice first > next open case > results. */
function nextStep(rows: Row[], practice: Row[]): { label: string; href: string; alt?: { label: string; href: string }; note?: string } {
  const lastAt = (r: Row) => r.progress.activity.reduce((m, a) => (a.at > m ? a.at : m), "");
  const activeReal = rows.filter((r) => r.progress.status === "active").sort((a, b) => lastAt(b).localeCompare(lastAt(a)))[0];
  if (activeReal) return { label: `Fortsæt ${activeReal.data.meta.number}: ${activeReal.data.meta.title}`, href: `/case/${activeReal.data.meta.id}` };
  const tut = practice[0];
  const firstOpen = rows.find((r) => r.progress.status === "not_started");
  const anyReal = rows.some((r) => r.progress.status !== "not_started");
  if (tut && tut.progress.status === "active") return { label: "Fortsæt øvelsessagen", href: `/case/${tut.data.meta.id}` };
  if (tut && tut.progress.status === "not_started" && !anyReal)
    return {
      label: "Start med øvelsessagen",
      href: `/case/${tut.data.meta.id}`,
      alt: firstOpen ? { label: `Spring over – gå til ${firstOpen.data.meta.number}`, href: `/case/${firstOpen.data.meta.id}` } : undefined,
      note: `${tut.data.meta.estimatedTime} med en guide, der viser dig vej. Tæller ikke med i din statistik.`,
    };
  if (firstOpen)
    return {
      label: `Start ${firstOpen.data.meta.number}: ${firstOpen.data.meta.title}`,
      href: `/case/${firstOpen.data.meta.id}`,
      note: `${firstOpen.data.meta.difficultyLabel} · ${firstOpen.data.meta.estimatedTime}. Du kan holde pause når som helst – fremdriften gemmes.`,
    };
  return { label: "Se dine resultater", href: "/konto", note: "Du har afsluttet alle sager i alphaen. Tak! Fortæl os gerne, hvad du synes." };
}

function HowStep({ n, icon, title, text }: { n: number; icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3 rounded-md border border-ink-800 bg-ink-900/60 px-3 py-2.5">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-signal-600/60 font-mono text-[11px] text-signal-300" aria-hidden>
        {n}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-medium text-ink-100">
          <span className="text-ink-400">{icon}</span>
          {title}
        </span>
        <span className="block text-xs text-ink-400">{text}</span>
      </span>
    </li>
  );
}

function StatusPill({ status, solved }: { status: Row["progress"]["status"]; solved?: boolean }) {
  const cls =
    status === "closed"
      ? "border-ok/50 text-ok"
      : status === "active"
        ? "border-signal-500/70 text-signal-200"
        : "border-ink-500/70 text-ink-200";
  const text = status === "closed" ? (solved ? "Opklaret" : "Afsluttet") : status === "active" ? "I gang" : "Ny sag";
  return <span className={`rounded-[2px] border bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] uppercase ${cls}`}>{text}</span>;
}

function Difficulty({ level }: { level: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`Sværhed ${level} af 5`} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={`h-2 w-2 rounded-[1px] ${i < level ? "bg-signal-500" : "bg-ink-600"}`} />
      ))}
    </span>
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
  const fresh = progress.status === "not_started";
  return (
    <div
      className={`mb-4 flex flex-col gap-4 rounded-md border bg-ink-900/60 p-4 sm:flex-row sm:items-center ${fresh ? "border-signal-600/50" : "border-dashed border-ink-600"}`}
      data-testid="practice-card"
    >
      <Link href={`/case/${data.meta.id}`} className="group relative block shrink-0 overflow-hidden rounded-[4px] sm:w-44" aria-label={`Åbn øvelsen ${data.meta.title}`}>
        <Scene id={data.meta.cover} sizes="(min-width: 640px) 176px, 100vw" className="aspect-[16/9] w-full transition-transform duration-700 group-hover:scale-[1.03] sm:aspect-[16/10]" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-signal-400 uppercase">
            <GraduationCap size={14} /> {fresh ? "Anbefalet første sag" : "Øvelsessag"}
          </span>
          {progress.status !== "not_started" && <Badge tone={progress.status === "closed" ? "green" : "red"}>{progress.status === "closed" ? "Gennemført" : "I gang"}</Badge>}
        </div>
        <div className="mt-1 text-lg font-semibold text-ink-50">{data.meta.title}</div>
        <p className="mt-1 text-sm leading-relaxed text-ink-300">
          Kort og nem øvelse med en guide, der viser, hvordan spillet virker. Hints er gratis, og den tæller ikke med i din statistik.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <Difficulty level={data.meta.difficulty} /> Let
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} /> {data.meta.estimatedTime}
          </span>
        </div>
        {progress.status === "active" && (
          <div className="mt-2 max-w-sm">
            <ProgressBar value={p.percent} />
          </div>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant={fresh ? "primary" : "secondary"} className="min-h-11 flex-1 sm:flex-none" onClick={onOpen} data-testid="practice-start">
          {fresh ? "Prøv øvelsen" : progress.status === "active" ? "Fortsæt øvelsen" : "Se opklaring"}
          <ArrowRight size={15} />
        </Button>
        {!fresh && (
          <Button variant="ghost" className="min-h-11 min-w-11" onClick={onReset} aria-label="Start øvelsen forfra" title="Start øvelsen forfra">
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
