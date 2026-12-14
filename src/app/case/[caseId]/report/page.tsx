"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, CheckCircle2, CircleSlash, FileWarning, Gavel, Lock, RotateCcw, Scale, Send, X, XCircle } from "lucide-react";
import type { CaseSolution } from "@/types/case";
import type { SubmittedReport } from "@/types/progress";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { evidenceGoal, scoreReport } from "@/lib/game/scoring";
import { investigationProgress } from "@/lib/game/progression";
import { formatDuration } from "@/lib/format";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, Button, ButtonLink, PageHeader, Panel, PanelHeader, cx } from "@/components/ui/primitives";
import { useRoom } from "@/lib/collab/RoomProvider";
import { TeamVotePanel, useTeamReport } from "@/components/collab/TeamReport";
import { DifficultyQuestion } from "@/components/case/DifficultyQuestion";

export default function ReportPage() {
  const { progress } = useActiveCase();
  return progress.status === "closed" && progress.report && progress.score ? <Debrief /> : <ReportForm />;
}

/* ================================================================== */
/* Form                                                                */
/* ================================================================== */

function ReportForm() {
  const { data, progress, submit } = useActiveCase();
  const room = useRoom();
  const [culprit, setCulprit] = useState("");
  const [motive, setMotive] = useState("");
  const [method, setMethod] = useState("");
  const [decisive, setDecisive] = useState("");
  const [supporting, setSupporting] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [narrative, setNarrative] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = data.items.filter((i) => progress.discovered.includes(i.id)).sort((a, b) => a.code.localeCompare(b.code, "da", { numeric: true }));
  const max = data.report.maxSupportingEvidence;
  const p = investigationProgress(data, progress);
  const questions = data.report.questions ?? [];
  const answered = questions.every((q) => answers[q.id]);
  const complete = culprit && motive && method && answered && decisive && supporting.length > 0;
  const nDecisive = 4 + questions.length;

  const toggle = (id: string) =>
    setSupporting((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= max ? s : [...s, id]));

  const onSubmit = async () => {
    setBusy(true);
    const report: SubmittedReport = {
      culpritId: culprit,
      motiveId: motive,
      methodId: method,
      decisiveItemId: decisive,
      supportingItemIds: supporting,
      ...(questions.length ? { answers } : {}),
      narrative,
      submittedAt: new Date().toISOString(),
    };
    const solution = await data.loadSolution();
    submit(report, scoreReport(data, solution, report, progress));
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHeader
        eyebrow="11 · Slutrapport"
        title="Indstilling til anklagemyndigheden"
        description={
          room.shared
            ? "I et delt rum stemmer alle på deres bud, og lederen indsender én rapport for hele holdet. Derefter lukkes sagen for alle og sammenholdes med de faktiske omstændigheder."
            : "Når du indsender rapporten, lukkes sagen, og din opklaring sammenholdes med de faktiske omstændigheder. Rapporten kan ikke ændres efter indsendelse."
        }
      />

      {p.percent < 60 && (
        <div className="mb-6 flex items-start gap-3 rounded-md border border-amber-cf/30 bg-amber-cf/10 p-4 text-sm text-amber-cf">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          Du har gennemgået {p.percent}% af sagens materiale og afhøringer. Der kan være afgørende spor, du endnu ikke har fundet.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Section n={1} title={data.report.culpritTitle ?? "Hvem begik drabet?"}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {data.suspects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setCulprit(s.id)}
                  className={cx(
                    "focus-ring overflow-hidden rounded-md border text-left transition-colors",
                    culprit === s.id ? "border-signal-500 ring-1 ring-signal-500" : "border-ink-700 hover:border-ink-500",
                  )}
                >
                  <Portrait id={s.portrait} className={culprit && culprit !== s.id ? "opacity-50" : ""} />
                  <div className="flex items-center justify-between border-t border-ink-700 bg-ink-900 px-3 py-2">
                    <div>
                      <div className="text-sm font-medium text-ink-50">{s.name}</div>
                      <div className="text-[11px] text-ink-400">{s.role}</div>
                    </div>
                    {culprit === s.id && <Check size={16} className="text-signal-400" />}
                  </div>
                </button>
              ))}
            </div>
          </Section>

          <Section n={2} title="Hvad var motivet?">
            <Options options={data.report.motives} value={motive} onChange={setMotive} />
          </Section>

          <Section n={3} title={data.report.methodTitle ?? "Hvordan blev drabet udført?"}>
            <Options options={data.report.methods} value={method} onChange={setMethod} />
          </Section>

          {questions.map((q, i) => (
            <Section key={q.id} n={4 + i} title={q.title} hint={q.hint}>
              <Options options={q.options} value={answers[q.id] ?? ""} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
            </Section>
          ))}

          <Section n={nDecisive} title="Hvad var den afgørende dokumentation?" hint="Vælg det ene stykke materiale, der i sidste ende fælder gerningspersonen.">
            <select
              value={decisive}
              onChange={(e) => setDecisive(e.target.value)}
              aria-label="Afgørende dokumentation"
              className="focus-ring w-full min-w-0 max-w-full truncate rounded border border-ink-600 bg-ink-900 px-3 py-2.5 text-sm text-ink-100"
            >
              <option value="">Vælg materiale …</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.code} — {i.title}
                </option>
              ))}
            </select>
          </Section>

          <Section n={nDecisive + 1} title="Hvilke beviser afslørede gerningspersonen?" hint={`Vælg op til ${max}. Irrelevant materiale trækker ned.`}>
            <div className="mb-2 text-xs text-ink-400 tabular">
              {supporting.length}/{max} valgt
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {items.map((i) => {
                const on = supporting.includes(i.id);
                return (
                  <button
                    key={i.id}
                    onClick={() => toggle(i.id)}
                    disabled={!on && supporting.length >= max}
                    className={cx(
                      "focus-ring flex min-w-0 items-center gap-2.5 rounded-[4px] border px-3 py-2 text-left text-[13px] transition-colors disabled:opacity-35",
                      on ? "border-signal-600 bg-signal-700/20 text-ink-50" : "border-ink-700 bg-ink-900 text-ink-200 hover:border-ink-500",
                    )}
                  >
                    <span className={cx("grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border", on ? "border-signal-400 bg-signal-500" : "border-ink-400")}>
                      {on && <Check size={11} className="text-white" />}
                    </span>
                    <span className="w-9 shrink-0 font-mono text-[11px] text-signal-400">{i.code}</span>
                    <span className="min-w-0 truncate" title={i.title}>{i.title}</span>
                  </button>
                );
              })}
            </div>
          </Section>

          <Section n={nDecisive + 2} title="Din redegørelse" hint="Valgfri. Beskriv hændelsesforløbet med dine egne ord – den gemmes sammen med rapporten.">
            <textarea
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              rows={6}
              placeholder="Hvem gjorde hvad, hvornår og hvordan …"
              className="focus-ring w-full rounded border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400"
            />
          </Section>
        </div>

        <div className="xl:sticky xl:top-16 xl:self-start">
          <Panel>
            <PanelHeader title="Opsummering" icon={<Gavel size={13} />} />
            <dl className="space-y-3 p-4 text-sm">
              <Summary label="Gerningsperson" value={data.suspects.find((s) => s.id === culprit)?.name} />
              <Summary label="Motiv" value={data.report.motives.find((m) => m.id === motive)?.label} />
              <Summary label="Fremgangsmåde" value={method ? `Mulighed ${data.report.methods.findIndex((m) => m.id === method) + 1}` : undefined} />
              {questions.map((q) => (
                <Summary key={q.id} label={q.short} value={q.options.find((o) => o.id === answers[q.id])?.label} />
              ))}
              <Summary label="Afgørende" value={data.items.find((i) => i.id === decisive)?.code} />
              <Summary label="Beviser" value={supporting.length ? supporting.map((id) => data.items.find((i) => i.id === id)?.code).join(", ") : undefined} />
            </dl>
            {!room.shared && (
            <div className="border-t border-ink-700 p-4">
              {!confirming ? (
                <Button variant="primary" className="w-full" disabled={!complete} onClick={() => setConfirming(true)}>
                  <Send size={15} /> Indsend slutrapport
                </Button>
              ) : (
                <div className="space-y-2 animate-fade-in">
                  <p className="text-xs text-amber-cf">Er du sikker? Sagen lukkes, og rapporten kan ikke ændres.</p>
                  <div className="flex gap-2">
                    <Button variant="primary" className="flex-1" onClick={onSubmit} disabled={busy}>
                      {busy ? "Evaluerer …" : "Ja, indsend"}
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirming(false)} disabled={busy}>
                      Annullér
                    </Button>
                  </div>
                </div>
              )}
              {!complete && <p className="mt-2 text-[11px] text-ink-400">Udfyld punkt 1–{nDecisive + 1} for at indsende.</p>}
            </div>
            )}
          </Panel>
          {room.shared && (
            <div className="mt-4">
              <TeamVotePanel
                data={data}
                narrative={narrative}
                draft={{ culprit, motive, method, decisive, supporting, answers }}
                onApply={(d) => {
                  setCulprit(d.culprit);
                  setMotive(d.motive);
                  setMethod(d.method);
                  setAnswers(d.answers);
                  // Only material this player has unlocked can be selected.
                  const own = new Set(progress.discovered);
                  setDecisive(own.has(d.decisive) ? d.decisive : "");
                  setSupporting(d.supporting.filter((id) => own.has(id)).slice(0, max));
                }}
              />
            </div>
          )}
          <div className="mt-3 flex items-center gap-2 px-1 text-[11px] text-ink-400">
            <Lock size={11} /> Løsningen er forseglet indtil indsendelse.
          </div>
        </div>
      </div>
    </>
  );
}

function Section({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Panel>
      <div className="border-b border-ink-700 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="grid h-6 w-6 place-items-center rounded-[3px] bg-ink-750 font-mono text-xs text-signal-400">{n}</span>
          <h2 className="text-[15px] font-semibold text-ink-50">{title}</h2>
        </div>
        {hint && <p className="mt-1 pl-9 text-xs text-ink-400">{hint}</p>}
      </div>
      <div className="p-5">{children}</div>
    </Panel>
  );
}

function Options({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      {options.map((o, i) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            "focus-ring flex w-full items-start gap-3 rounded-[4px] border px-3.5 py-3 text-left text-sm leading-relaxed transition-colors",
            value === o.id ? "border-signal-600 bg-signal-700/20 text-ink-50" : "border-ink-700 bg-ink-900 text-ink-200 hover:border-ink-500",
          )}
        >
          <span className={cx("mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2", value === o.id ? "border-signal-400 bg-signal-500" : "border-ink-400")} />
          <span>
            <span className="mr-1.5 font-mono text-xs text-ink-400">{i + 1}.</span>
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}

function Summary({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">{label}</dt>
      <dd className={cx("mt-0.5", value ? "text-ink-100" : "text-ink-400")}>{value ?? "Ikke valgt"}</dd>
    </div>
  );
}

/* ================================================================== */
/* Debrief                                                             */
/* ================================================================== */

function Debrief() {
  const { data, progress, reset, ui } = useActiveCase();
  const router = useRouter();
  const [sol, setSol] = useState<CaseSolution | null>(null);
  useEffect(() => {
    data.loadSolution().then(setSol);
  }, [data]);

  const r = progress.report!;
  const s = progress.score!;
  const team = useTeamReport();
  if (!sol) return <div className="py-20 text-center font-mono text-xs tracking-widest text-ink-400 uppercase">Åbner forseglet løsning …</div>;

  const culprit = data.suspects.find((x) => x.id === sol.culpritId)!;
  const yourCulprit = data.suspects.find((x) => x.id === r.culpritId);
  const item = (id: string) => data.items.find((i) => i.id === id)!;
  const cited = new Set([...r.supportingItemIds, r.decisiveItemId]);

  const rows = [
    { label: "Gerningsperson", ok: s.culprit.correct, pts: s.culprit, yours: yourCulprit?.name ?? "—", truth: culprit.name },
    { label: "Motiv", ok: s.motive.correct, pts: s.motive, yours: data.report.motives.find((m) => m.id === r.motiveId)?.label ?? "—", truth: data.report.motives.find((m) => m.id === sol.motiveId)!.label },
    { label: "Hændelsesforløb", ok: s.method.correct, pts: s.method, yours: data.report.methods.find((m) => m.id === r.methodId)?.label ?? "—", truth: data.report.methods.find((m) => m.id === sol.methodId)!.label },
    ...(data.report.questions ?? []).map((q) => {
      const pts = s.questions?.find((x) => x.id === q.id) ?? { correct: false, points: 0, max: 0 };
      const label = (id?: string) => q.options.find((o) => o.id === id)?.label ?? "—";
      return { label: q.short, ok: pts.correct, pts, yours: label(r.answers?.[q.id]), truth: label(sol.answers?.[q.id]) };
    }),
    { label: "Afgørende dokumentation", ok: s.decisive.correct, pts: s.decisive, yours: `${item(r.decisiveItemId).code} ${item(r.decisiveItemId).title}`, truth: sol.decisiveItemIds.map((id) => item(id).code).join(" / ") },
  ];

  return (
    <>
      <PageHeader eyebrow="11 · Slutrapport · Sagen er lukket" title={s.solved ? "Sagen er opklaret" : "Sagen er ikke opklaret"} description={sol.headline} />

      {/* Verdict */}
      <Panel className={cx("mb-6 overflow-hidden", s.solved ? "border-ok/40" : "border-signal-600/60")}>
        <div className="grid md:grid-cols-[220px_1fr_220px]">
          <div className="relative border-b border-ink-700 md:border-r md:border-b-0">
            <Portrait id={culprit.portrait} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3">
              <div className="text-[10px] font-semibold tracking-[0.16em] text-signal-300 uppercase">Gerningsperson</div>
              <div className="font-semibold text-white">{culprit.name}</div>
            </div>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2">
              {s.solved ? <CheckCircle2 className="text-ok" /> : <XCircle className="text-signal-400" />}
              <span className="text-lg font-semibold text-ink-50">{s.rank}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              {s.solved
                ? `Du pegede på den rigtige gerningsperson. ${s.total >= 75 ? "Din rapport er velunderbygget og vil kunne bære en tiltale." : "Men dokumentationen har svagheder, som en forsvarer vil udnytte."}`
                : `Du pegede på ${yourCulprit?.name ?? "den forkerte person"}. Den egentlige gerningsperson går fri – indtil videre.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-400">
              <span>Efterforskningstid: <span className="text-ink-200">{formatDuration(progress.playSeconds)}</span></span>
              <span>{s.thoroughness.keyTotal ? "Centrale beviser gennemgået" : "Materiale gennemgået"}: <span className="text-ink-200">{s.thoroughness.keyTotal ? `${s.thoroughness.keyViewed} af ${s.thoroughness.keyTotal}` : `${s.thoroughness.percent}%`}</span></span>
              {team && (
                <span data-testid="team-report-note">
                  Holdets rapport: <span className="text-ink-200">afleveret af {team.submittedBy} · {team.votes} stemme{team.votes === 1 ? "" : "r"}</span>
                </span>
              )}
              {s.hints && s.hints.used > 0 && (
                <span data-testid="hint-penalty">
                  Konkrete hints: <span className="text-ink-200">{s.hints.used} (−{s.hints.points} point)</span>
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-center justify-center border-t border-ink-700 bg-ink-900 p-6 md:border-t-0 md:border-l">
            <div className="text-[10px] font-semibold tracking-[0.18em] text-ink-400 uppercase">Efterforskningsscore</div>
            <div className={cx("mt-1 text-6xl font-semibold tabular", s.solved ? "text-ink-50" : "text-signal-300")}>{s.total}</div>
            <div className="text-xs text-ink-400">af 100 point</div>
          </div>
        </div>
      </Panel>

      <DifficultyQuestion caseId={data.meta.id} submittedAt={r.submittedAt} />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Din rapport mod de faktiske omstændigheder" icon={<Scale size={13} />} />
            <div className="divide-y divide-ink-800">
              {rows.map((row) => (
                <div key={row.label} className="grid gap-3 p-4 md:grid-cols-[170px_1fr_70px]">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink-100">
                    {row.ok ? <Check size={15} className="text-ok" /> : <X size={15} className="text-signal-400" />}
                    {row.label}
                  </div>
                  <div className="space-y-1 text-[13px]">
                    <div className="text-ink-400">
                      Din vurdering: <span className={row.ok ? "text-ink-100" : "text-signal-300 line-through decoration-signal-700"}>{row.yours}</span>
                    </div>
                    {!row.ok && <div className="text-ink-200">Korrekt: {row.truth}</div>}
                  </div>
                  <div className="text-right font-mono text-sm text-ink-300 tabular">
                    {row.pts.points}/{row.pts.max}
                  </div>
                </div>
              ))}
              <div className="grid gap-3 p-4 md:grid-cols-[170px_1fr_70px]">
                <div className="text-sm font-medium text-ink-100">Understøttende beviser</div>
                <div className="text-[13px] text-ink-400">
                  {s.evidence.matched.length} af {r.supportingItemIds.length} valgte beviser er centrale i sagen. Fuld score kræver {evidenceGoal(sol, r.decisiveItemId)} centrale
                  beviser; hvert bevis uden betydning for sagen koster 1 point.
                </div>
                <div className="text-right font-mono text-sm text-ink-300 tabular">
                  {s.evidence.points}/{s.evidence.max}
                </div>
              </div>
              <div className="grid gap-3 p-4 md:grid-cols-[170px_1fr_70px]">
                <div className="text-sm font-medium text-ink-100">Grundighed</div>
                <div className="text-[13px] text-ink-400">{s.thoroughness.keyTotal
                    ? `Du åbnede ${s.thoroughness.keyViewed} af sagens ${s.thoroughness.keyTotal} centrale beviser. Det giver ikke ekstra point at åbne alt – kun det, der betyder noget.`
                    : `${s.thoroughness.percent}% af materiale og afhøringer gennemgået.`}</div>
                <div className="text-right font-mono text-sm text-ink-300 tabular">
                  {s.thoroughness.points}/{s.thoroughness.max}
                </div>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Sådan skete det" />
            <div className="space-y-3 p-5 text-sm leading-relaxed text-ink-200">
              {sol.summary.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="mx-5 mb-5 rounded-md border border-signal-700/50 bg-signal-700/10 p-4">
              <div className="mb-1 text-[11px] font-semibold tracking-[0.16em] text-signal-300 uppercase">Sagens twist</div>
              <p className="text-sm leading-relaxed text-ink-100">{sol.twist}</p>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title={sol.reconstructionTitle} />
            <ol className="relative space-y-3 p-5 pl-36">
              <span className="absolute top-6 bottom-6 left-[132px] w-px bg-ink-700" />
              {sol.reconstruction.map((e) => (
                <li key={e.time} className="relative text-sm text-ink-200">
                  <span className="absolute top-0 -left-[124px] w-28 text-right font-mono text-[12px] whitespace-nowrap text-signal-300">{e.time}</span>
                  <span className="absolute top-1.5 -left-[11px] h-2 w-2 rounded-full bg-signal-500" />
                  {e.text}
                </li>
              ))}
            </ol>
          </Panel>

          <Panel>
            <PanelHeader title="Hvorfor de andre ikke gjorde det" />
            <div className="divide-y divide-ink-800">
              {Object.entries(sol.cleared).map(([id, why]) => {
                const p = data.suspects.find((x) => x.id === id)!;
                return (
                  <div key={id} className="flex gap-4 p-4">
                    <div className="w-14 shrink-0 overflow-hidden rounded-sm border border-ink-700">
                      <Portrait id={p.portrait} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-ink-50">{p.name}</div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-300">{why}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          {r.narrative && (
            <Panel>
              <PanelHeader title="Din redegørelse" />
              <p className="p-5 text-sm leading-relaxed whitespace-pre-wrap text-ink-300">{r.narrative}</p>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel>
            <PanelHeader title="Afgørende beviser" />
            <ul className="divide-y divide-ink-800">
              {sol.keyItemIds.map((id) => {
                const i = item(id);
                const wasCited = cited.has(id);
                const seen = progress.viewed.includes(id);
                return (
                  <li key={id}>
                    <button onClick={() => ui.openItem(id)} className="w-full px-4 py-3 text-left hover:bg-ink-800">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-signal-400">{i.code}</span>
                        <span className="flex-1 text-[13px] font-medium text-ink-100">{i.title}</span>
                        {wasCited ? <Badge tone="green">Anført</Badge> : seen ? <Badge tone="amber">Overset</Badge> : <Badge tone="red">Ikke fundet</Badge>}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink-400">{sol.keyItemNotes[id]}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel>
            <PanelHeader title="Oversete spor" icon={<FileWarning size={13} />} meta={s.overlooked.length} />
            {s.overlooked.length === 0 ? (
              <p className="p-4 text-sm text-ink-300">Du anførte alle centrale beviser. Fremragende arbejde.</p>
            ) : (
              <ul className="space-y-1 p-3">
                {s.overlooked.map((id) => (
                  <li key={id} className="flex items-center gap-2 rounded px-2 py-1.5 text-[13px] text-ink-300">
                    <CircleSlash size={13} className="text-ink-400" />
                    <span className="shrink-0 font-mono text-[11px] whitespace-nowrap text-signal-400">{item(id).code}</span>
                    {item(id).title}
                    {!progress.discovered.includes(id) && <span className="ml-auto text-[10px] text-ink-400">aldrig fremskaffet</span>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel className="space-y-2 p-4">
            <ButtonLink href="/" variant="secondary" className="w-full">
              Til efterforskningsoversigten
            </ButtonLink>
            <Button
              variant="danger"
              className="w-full"
              onClick={() => {
                if (confirm("Start sagen forfra? Al fremdrift, noter og tavle nulstilles.")) {
                  reset();
                  router.push(`/case/${data.meta.id}`);
                }
              }}
            >
              <RotateCcw size={14} /> Spil sagen igen
            </Button>
          </Panel>
        </div>
      </div>
    </>
  );
}
