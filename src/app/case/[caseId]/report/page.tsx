"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  CircleSlash,
  FileWarning,
  Gavel,
  Home,
  ListChecks,
  Lock,
  RotateCcw,
  Scale,
  Search,
  Send,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import type { CaseItem, CaseSolution } from "@/types/case";
import type { SubmittedReport } from "@/types/progress";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { useGame } from "@/lib/game/store";
import { evidenceGoal, scoreReport } from "@/lib/game/scoring";
import { investigationProgress } from "@/lib/game/progression";
import { formatDuration } from "@/lib/format";
import { REAL_CASES } from "@/data/cases";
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

interface Step {
  id: string;
  n: number;
  short: string;
  done: boolean;
  value?: string;
  missing: string;
}

const stepAnchor = (id: string) => `report-step-${id}`;

function scrollToStep(id: string) {
  const el = document.getElementById(stepAnchor(id));
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  // Move focus for keyboard and screen-reader users without a second scroll jump.
  el.focus({ preventScroll: true });
}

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
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = data.items.filter((i) => progress.discovered.includes(i.id)).sort((a, b) => a.code.localeCompare(b.code, "da", { numeric: true }));
  const max = data.report.maxSupportingEvidence;
  const p = investigationProgress(data, progress);
  const questions = data.report.questions ?? [];
  const nDecisive = 4 + questions.length;
  const itemLabel = (id: string) => {
    const i = data.items.find((x) => x.id === id);
    return i ? `${i.code} ${i.title}` : undefined;
  };

  const steps: Step[] = [
    { id: "culprit", n: 1, short: "Gerningsperson", done: !!culprit, value: data.suspects.find((s) => s.id === culprit)?.name, missing: "Vælg en gerningsperson." },
    { id: "motive", n: 2, short: "Motiv", done: !!motive, value: data.report.motives.find((m) => m.id === motive)?.label, missing: "Vælg et motiv." },
    { id: "method", n: 3, short: "Fremgangsmåde", done: !!method, value: data.report.methods.find((m) => m.id === method)?.label, missing: "Vælg, hvordan det skete." },
    ...questions.map((q, i) => ({
      id: `q-${q.id}`,
      n: 4 + i,
      short: q.short,
      done: !!answers[q.id],
      value: q.options.find((o) => o.id === answers[q.id])?.label,
      missing: "Vælg et svar.",
    })),
    { id: "decisive", n: nDecisive, short: "Afgørende bevis", done: !!decisive, value: decisive ? itemLabel(decisive) : undefined, missing: "Vælg det afgørende bevis." },
    {
      id: "supporting",
      n: nDecisive + 1,
      short: "Øvrige beviser",
      done: supporting.length > 0,
      value: supporting.length ? supporting.map((id) => data.items.find((i) => i.id === id)?.code).join(", ") : undefined,
      missing: "Vælg mindst ét bevis.",
    },
  ];
  const stepOf = (id: string) => steps.find((s) => s.id === id)!;
  const doneCount = steps.filter((s) => s.done).length;
  const missing = steps.filter((s) => !s.done);
  const complete = missing.length === 0;
  const errorOf = (id: string) => (attempted && !stepOf(id).done ? stepOf(id).missing : undefined);

  const toggle = (id: string) =>
    setSupporting((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= max ? s : [...s, id]));

  const trySubmit = () => {
    if (!complete) {
      setAttempted(true);
      scrollToStep(missing[0].id);
      return;
    }
    setConfirming(true);
  };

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
            ? "Udfyld punkterne med dit bud, og afgiv din stemme. Lederen indsender én rapport for hele holdet."
            : "Udfyld punkterne ét ad gangen. Når du indsender, lukkes sagen, og du ser løsningen."
        }
      />

      {p.percent < 60 && (
        <div className="mb-6 flex items-start gap-3 rounded-md border border-amber-cf/30 bg-amber-cf/10 p-4 text-sm text-amber-cf">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            Du har kun gennemgået {p.percent}% af materialet og afhøringerne. Du kan godt indsende nu, men du kan mangle vigtige spor.
          </span>
        </div>
      )}

      {/* Compact progress strip for phones and tablets (the checklist sits in the sidebar on wide screens). */}
      <div className="sticky top-12 z-10 -mx-4 mb-4 border-b border-ink-800 bg-ink-950/90 px-4 py-2 backdrop-blur md:-mx-8 md:px-8 xl:hidden" data-testid="report-progress">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-ink-300">
              <span className="font-semibold text-ink-50 tabular">{doneCount}</span> af {steps.length} punkter udfyldt
            </div>
            <ProgressSegments steps={steps} className="mt-1" />
          </div>
          {complete ? (
            <a href="#report-submit" className="focus-ring inline-flex min-h-10 shrink-0 items-center gap-1 rounded-[4px] border border-ok/40 px-3 text-xs font-medium text-ok">
              Klar <ArrowRight size={13} />
            </a>
          ) : (
            <a
              href={`#${stepAnchor(missing[0].id)}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToStep(missing[0].id);
              }}
              className="focus-ring inline-flex min-h-10 shrink-0 items-center gap-1 rounded-[4px] border border-ink-600 px-3 text-xs font-medium text-ink-100"
            >
              Næste: punkt {missing[0].n} <ArrowRight size={13} />
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Section id="culprit" n={1} title={data.report.culpritTitle ?? "Hvem begik drabet?"} done={!!culprit} error={errorOf("culprit")}>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4" role="group" aria-label="Mistænkte">
              {data.suspects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCulprit(s.id)}
                  aria-pressed={culprit === s.id}
                  className={cx(
                    "focus-ring overflow-hidden rounded-md border text-left transition-colors",
                    culprit === s.id ? "border-signal-500 ring-1 ring-signal-500" : "border-ink-700 hover:border-ink-500",
                  )}
                >
                  <Portrait id={s.portrait} className={culprit && culprit !== s.id ? "opacity-50" : ""} />
                  <div className="flex items-center justify-between gap-2 border-t border-ink-700 bg-ink-900 px-3 py-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink-50">{s.name}</div>
                      <div className="text-[11px] text-ink-400">{s.role}</div>
                    </div>
                    {culprit === s.id && <Check size={16} className="shrink-0 text-signal-400" />}
                  </div>
                </button>
              ))}
            </div>
          </Section>

          <Section id="motive" n={2} title="Hvad var motivet?" done={!!motive} error={errorOf("motive")}>
            <Options options={data.report.motives} value={motive} onChange={setMotive} />
          </Section>

          <Section id="method" n={3} title={data.report.methodTitle ?? "Hvordan blev drabet udført?"} done={!!method} error={errorOf("method")}>
            <Options options={data.report.methods} value={method} onChange={setMethod} />
          </Section>

          {questions.map((q, i) => (
            <Section key={q.id} id={`q-${q.id}`} n={4 + i} title={q.title} hint={q.hint} done={!!answers[q.id]} error={errorOf(`q-${q.id}`)}>
              <Options options={q.options} value={answers[q.id] ?? ""} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
            </Section>
          ))}

          <Section
            id="decisive"
            n={nDecisive}
            title="Hvad var den afgørende dokumentation?"
            hint="Vælg det ene bevis, der til sidst fælder gerningspersonen. Du kan kun vælge materiale, du har fundet."
            done={!!decisive}
            error={errorOf("decisive")}
          >
            <DecisivePicker caseId={data.meta.id} items={items} value={decisive} onChange={setDecisive} />
          </Section>

          <Section
            id="supporting"
            n={nDecisive + 1}
            title="Hvilke beviser afslørede gerningspersonen?"
            hint={`Vælg op til ${max} beviser, der peger på gerningspersonen. Beviser uden betydning for sagen giver minuspoint.`}
            done={supporting.length > 0}
            error={errorOf("supporting")}
          >
            <SupportingPicker caseId={data.meta.id} items={items} selected={supporting} max={max} decisive={decisive} onToggle={toggle} onClear={() => setSupporting([])} />
          </Section>

          <Section id="narrative" n={nDecisive + 2} title="Din redegørelse" hint="Valgfri. Skriv med dine egne ord, hvad der skete. Den gemmes sammen med rapporten." optional>
            <textarea
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              rows={6}
              aria-label="Din redegørelse"
              placeholder="Hvem gjorde hvad, hvornår og hvordan …"
              className="focus-ring w-full rounded border border-ink-600 bg-ink-900 px-3 py-2 text-base text-ink-100 placeholder:text-ink-400 md:text-sm"
            />
          </Section>
        </div>

        <div className="xl:sticky xl:top-16 xl:self-start">
          <Panel id="report-submit" className="scroll-mt-28">
            <PanelHeader title="Tjekliste" icon={<ListChecks size={13} />} meta={<span className="tabular">{doneCount}/{steps.length}</span>} />
            <div className="px-4 pt-3">
              <ProgressSegments steps={steps} />
            </div>
            <ol className="space-y-0.5 p-2 text-sm" data-testid="report-checklist">
              {steps.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${stepAnchor(s.id)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToStep(s.id);
                    }}
                    className="focus-ring flex min-h-10 items-start gap-2.5 rounded px-2 py-1.5 hover:bg-ink-800"
                  >
                    {s.done ? (
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                    ) : (
                      <Circle size={16} className={cx("mt-0.5 shrink-0", attempted ? "text-signal-400" : "text-ink-500")} aria-hidden />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
                        {s.n}. {s.short}
                      </span>
                      <span className={cx("mt-0.5 line-clamp-2 block text-[13px]", s.done ? "text-ink-100" : attempted ? "text-signal-300" : "text-ink-400")}>
                        {s.value ?? (attempted ? s.missing : "Mangler")}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            {!room.shared && (
              <div className="border-t border-ink-700 p-4">
                <Button variant="primary" className="min-h-11 w-full" onClick={trySubmit} aria-describedby="report-submit-status">
                  <Send size={15} /> Indsend slutrapport
                </Button>
                <p id="report-submit-status" className={cx("mt-2 text-[11px]", complete ? "text-ok" : attempted ? "text-signal-300" : "text-ink-400")} aria-live="polite">
                  {complete
                    ? "Alt er udfyldt. Du får vist et overblik, før rapporten sendes."
                    : `Mangler ${missing.length === 1 ? "punkt" : "punkterne"} ${missing.map((s) => s.n).join(", ")}.`}
                </p>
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
            <Lock size={11} /> Løsningen er forseglet, indtil rapporten er indsendt.
          </div>
        </div>
      </div>

      {confirming && (
        <ConfirmDialog steps={steps} narrative={!!narrative.trim()} busy={busy} onConfirm={onSubmit} onCancel={() => setConfirming(false)} />
      )}
    </>
  );
}

function ProgressSegments({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <div className={cx("flex gap-1", className)} aria-hidden>
      {steps.map((s) => (
        <span key={s.id} className={cx("h-1.5 flex-1 rounded-full", s.done ? "bg-ok" : "bg-ink-700")} />
      ))}
    </div>
  );
}

function Section({
  id,
  n,
  title,
  hint,
  done,
  optional,
  error,
  children,
}: {
  id: string;
  n: number;
  title: string;
  hint?: string;
  done?: boolean;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  const errId = `${stepAnchor(id)}-error`;
  return (
    <Panel
      id={stepAnchor(id)}
      tabIndex={-1}
      aria-labelledby={`${stepAnchor(id)}-title`}
      aria-describedby={error ? errId : undefined}
      role="region"
      className={cx("scroll-mt-28 outline-none", error && "border-signal-600/70")}
    >
      <div className="border-b border-ink-700 px-4 py-3.5 md:px-5">
        <div className="flex items-center gap-3">
          <span
            className={cx(
              "grid h-6 w-6 shrink-0 place-items-center rounded-[3px] font-mono text-xs",
              done ? "bg-ok/15 text-ok" : "bg-ink-750 text-signal-400",
            )}
          >
            {done ? <Check size={13} aria-label="Udfyldt" /> : n}
          </span>
          <h2 id={`${stepAnchor(id)}-title`} className="text-[15px] font-semibold text-ink-50">
            {title}
          </h2>
          {optional && <span className="ml-auto text-[10px] font-semibold tracking-wider text-ink-400 uppercase">Valgfri</span>}
        </div>
        {hint && <p className="mt-1 pl-9 text-xs text-ink-400">{hint}</p>}
        {error && (
          <p id={errId} role="alert" className="mt-2 flex items-center gap-1.5 pl-9 text-xs font-medium text-signal-300">
            <AlertCircle size={13} className="shrink-0" /> {error}
          </p>
        )}
      </div>
      <div className="p-4 md:p-5">{children}</div>
    </Panel>
  );
}

function Options({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      {options.map((o, i) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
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

const matches = (i: CaseItem, q: string) => !q || `${i.code} ${i.title} ${i.category}`.toLowerCase().includes(q.trim().toLowerCase());

function ItemSearch({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="relative mb-3">
      <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder="Søg på kode eller titel …"
        className="focus-ring min-h-11 w-full rounded border border-ink-600 bg-ink-900 py-2 pr-3 pl-9 text-base text-ink-100 placeholder:text-ink-400 md:text-sm"
      />
    </div>
  );
}

function NoMaterial({ caseId }: { caseId: string }) {
  return (
    <div className="rounded-md border border-dashed border-ink-600 p-4 text-sm text-ink-300">
      Du har ikke fundet noget materiale endnu. Se beviser og dokumenter igennem først.
      <div className="mt-3">
        <ButtonLink href={`/case/${caseId}/evidence`} variant="secondary" className="min-h-10">
          Gå til beviser <ArrowRight size={14} />
        </ButtonLink>
      </div>
    </div>
  );
}

/** Decisive evidence: a searchable list of found items, shown as radio cards with code and title. */
function DecisivePicker({ caseId, items, value, onChange }: { caseId: string; items: CaseItem[]; value: string; onChange: (v: string) => void }) {
  const [q, setQ] = useState("");
  if (items.length === 0) return <NoMaterial caseId={caseId} />;
  const shown = items.filter((i) => matches(i, q));
  const chosen = items.find((i) => i.id === value);
  return (
    <div>
      {chosen && (
        <div className="mb-3 flex items-center gap-2 rounded-[4px] border border-signal-600/60 bg-signal-700/15 px-3 py-2 text-[13px] text-ink-100">
          <Check size={14} className="shrink-0 text-signal-400" />
          <span className="text-ink-400">Valgt:</span>
          <span className="font-mono text-[11px] text-signal-300">{chosen.code}</span>
          <span className="min-w-0 truncate">{chosen.title}</span>
        </div>
      )}
      {items.length > 8 && <ItemSearch value={q} onChange={setQ} label="Søg efter afgørende bevis" />}
      <div role="radiogroup" aria-label="Afgørende dokumentation" className="grid max-h-[26rem] grid-cols-1 gap-1.5 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2">
        {shown.map((i) => {
          const on = i.id === value;
          return (
            <button
              key={i.id}
              type="button"
              role="radio"
              aria-checked={on}
              data-testid={`decisive-${i.id}`}
              onClick={() => onChange(i.id)}
              className={cx(
                "focus-ring flex min-h-12 min-w-0 items-start gap-2.5 rounded-[4px] border px-3 py-2 text-left transition-colors",
                on ? "border-signal-600 bg-signal-700/20 text-ink-50" : "border-ink-700 bg-ink-900 text-ink-200 hover:border-ink-500",
              )}
            >
              <span className={cx("mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2", on ? "border-signal-400 bg-signal-500" : "border-ink-400")} />
              <span className="min-w-0">
                <span className="flex items-baseline gap-2">
                  <span className="shrink-0 font-mono text-[11px] text-signal-400">{i.code}</span>
                  <span className="line-clamp-2 text-[13px] leading-snug">{i.title}</span>
                </span>
                <span className="mt-0.5 block text-[11px] text-ink-400">{i.category}</span>
              </span>
            </button>
          );
        })}
        {shown.length === 0 && <p className="text-xs text-ink-400">Intet materiale passer til „{q}“.</p>}
      </div>
    </div>
  );
}

function SupportingPicker({
  caseId,
  items,
  selected,
  max,
  decisive,
  onToggle,
  onClear,
}: {
  caseId: string;
  items: CaseItem[];
  selected: string[];
  max: number;
  decisive: string;
  onToggle: (id: string) => void;
  onClear: () => void;
}) {
  const [q, setQ] = useState("");
  if (items.length === 0) return <NoMaterial caseId={caseId} />;
  const shown = items.filter((i) => matches(i, q));
  const full = selected.length >= max;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs" aria-live="polite">
        <span className={cx("tabular", full ? "text-amber-cf" : "text-ink-300")}>
          <span className="font-semibold">{selected.length}</span> af {max} valgt
          {full && " – fjern et bevis for at vælge et andet"}
        </span>
        {selected.length > 0 && (
          <span className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-signal-300">{selected.map((id) => items.find((i) => i.id === id)?.code).join(" · ")}</span>
          </span>
        )}
      </div>
      {items.length > 10 && <ItemSearch value={q} onChange={setQ} label="Søg efter beviser" />}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {shown.map((i) => {
          const on = selected.includes(i.id);
          return (
            <button
              key={i.id}
              type="button"
              onClick={() => onToggle(i.id)}
              disabled={!on && full}
              aria-pressed={on}
              className={cx(
                "focus-ring flex min-h-11 min-w-0 items-center gap-2.5 rounded-[4px] border px-3 py-2 text-left text-[13px] transition-colors disabled:opacity-35",
                on ? "border-signal-600 bg-signal-700/20 text-ink-50" : "border-ink-700 bg-ink-900 text-ink-200 hover:border-ink-500",
              )}
            >
              <span className={cx("grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border", on ? "border-signal-400 bg-signal-500" : "border-ink-400")}>
                {on && <Check size={11} className="text-white" />}
              </span>
              <span className="w-9 shrink-0 font-mono text-[11px] text-signal-400">{i.code}</span>
              <span className="line-clamp-2 min-w-0 leading-snug" title={i.title}>
                {i.title}
              </span>
              {i.id === decisive && <span className="ml-auto shrink-0 text-[10px] text-ink-400">afgørende</span>}
            </button>
          );
        })}
        {shown.length === 0 && <p className="text-xs text-ink-400">Intet materiale passer til „{q}“.</p>}
      </div>
      {selected.length > 0 && (
        <button type="button" onClick={onClear} className="focus-ring mt-3 min-h-9 rounded px-1 text-xs text-ink-400 hover:text-ink-200">
          Fjern alle valgte
        </button>
      )}
    </div>
  );
}

function ConfirmDialog({ steps, narrative, busy, onConfirm, onCancel }: { steps: Step[]; narrative: boolean; busy: boolean; onConfirm: () => void; onCancel: () => void }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const latest = useRef({ busy, onCancel });
  useEffect(() => {
    latest.current = { busy, onCancel };
  });
  // Focus once on open (the page re-renders every second while the play timer runs).
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !latest.current.busy) latest.current.onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !busy && onCancel()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        data-testid="confirm-report"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-lg border border-ink-600 bg-ink-850 shadow-2xl animate-fade-in sm:rounded-lg"
      >
        <div className="border-b border-ink-700 px-5 py-4">
          <h2 id="confirm-title" className="flex items-center gap-2 text-lg font-semibold text-ink-50">
            <Gavel size={17} className="text-signal-400" /> Klar til at indsende?
          </h2>
          <p id="confirm-desc" className="mt-1.5 flex items-start gap-2 text-sm text-amber-cf">
            <Lock size={14} className="mt-0.5 shrink-0" />
            Når du indsender, lukkes sagen, og du ser løsningen. Du kan ikke ændre rapporten bagefter.
          </p>
        </div>
        <dl className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 py-4 text-sm">
          {steps.map((s) => (
            <div key={s.id}>
              <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">{s.short}</dt>
              <dd className="mt-0.5 text-ink-100">{s.value}</dd>
            </div>
          ))}
          <div>
            <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Redegørelse</dt>
            <dd className="mt-0.5 text-ink-300">{narrative ? "Skrevet" : "Ingen (valgfri)"}</dd>
          </div>
        </dl>
        <div className="flex flex-col-reverse gap-2 border-t border-ink-700 p-4 sm:flex-row sm:justify-end">
          <Button ref={cancelRef} variant="ghost" className="min-h-11 border-ink-600" onClick={onCancel} disabled={busy}>
            Tilbage og ret
          </Button>
          <Button variant="primary" className="min-h-11" onClick={onConfirm} disabled={busy}>
            <Send size={14} /> {busy ? "Evaluerer …" : "Ja, indsend"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Debrief                                                             */
/* ================================================================== */

function Debrief() {
  const { data, progress, reset, ui } = useActiveCase();
  const { save } = useGame();
  const router = useRouter();
  const [sol, setSol] = useState<CaseSolution | null>(null);
  useEffect(() => {
    data.loadSolution().then(setSol);
  }, [data]);

  const r = progress.report!;
  const s = progress.score!;
  const team = useTeamReport();

  // Suggest the next real case the player has not closed yet (in catalogue order, after this one).
  const nextCase = useMemo(() => {
    const idx = REAL_CASES.findIndex((c) => c.meta.id === data.meta.id);
    const order = [...REAL_CASES.slice(idx + 1), ...REAL_CASES.slice(0, Math.max(0, idx))];
    return order.find((c) => c.meta.id !== data.meta.id && save.cases[c.meta.id]?.status !== "closed") ?? null;
  }, [data.meta.id, save.cases]);

  if (!sol) return <div className="py-20 text-center font-mono text-xs tracking-widest text-ink-400 uppercase">Åbner forseglet løsning …</div>;

  const culprit = data.suspects.find((x) => x.id === sol.culpritId)!;
  const yourCulprit = data.suspects.find((x) => x.id === r.culpritId);
  const item = (id: string) => data.items.find((i) => i.id === id)!;
  const cited = new Set([...r.supportingItemIds, r.decisiveItemId]);
  const goal = evidenceGoal(sol, r.decisiveItemId);
  const irrelevant = r.supportingItemIds.length - s.evidence.matched.length;

  const rows = [
    { label: "Gerningsperson", ok: s.culprit.correct, pts: s.culprit, yours: yourCulprit?.name ?? "—", truth: culprit.name },
    { label: "Motiv", ok: s.motive.correct, pts: s.motive, yours: data.report.motives.find((m) => m.id === r.motiveId)?.label ?? "—", truth: data.report.motives.find((m) => m.id === sol.motiveId)!.label },
    { label: "Hændelsesforløb", ok: s.method.correct, pts: s.method, yours: data.report.methods.find((m) => m.id === r.methodId)?.label ?? "—", truth: data.report.methods.find((m) => m.id === sol.methodId)!.label },
    ...(data.report.questions ?? []).map((q) => {
      const pts = s.questions?.find((x) => x.id === q.id) ?? { correct: false, points: 0, max: 0 };
      const label = (id?: string) => q.options.find((o) => o.id === id)?.label ?? "—";
      return { label: q.short, ok: pts.correct, pts, yours: label(r.answers?.[q.id]), truth: label(sol.answers?.[q.id]) };
    }),
    {
      label: "Afgørende bevis",
      ok: s.decisive.correct,
      pts: s.decisive,
      yours: `${item(r.decisiveItemId).code} ${item(r.decisiveItemId).title}`,
      truth: sol.decisiveItemIds.map((id) => `${item(id).code} ${item(id).title}`).join(" eller "),
    },
  ];
  const right = rows.filter((x) => x.ok).length;

  const points: { label: string; points: number; max: number; note?: string }[] = [
    ...rows.map((x) => ({ label: x.label, points: x.pts.points, max: x.pts.max })),
    {
      label: "Øvrige beviser",
      points: s.evidence.points,
      max: s.evidence.max,
      note: `${s.evidence.matched.length} af dine ${r.supportingItemIds.length} beviser var centrale. Fuld score kræver ${goal}.${irrelevant > 0 ? ` ${irrelevant} uden betydning (−1 hver).` : ""}`,
    },
    {
      label: "Grundighed",
      points: s.thoroughness.points,
      max: s.thoroughness.max,
      note: s.thoroughness.keyTotal
        ? `Du åbnede ${s.thoroughness.keyViewed} af ${s.thoroughness.keyTotal} centrale beviser. Det giver ikke point at åbne alt andet.`
        : `${s.thoroughness.percent}% af materialet gennemgået.`,
    },
  ];

  const replay = () => {
    if (confirm("Start sagen forfra? Al fremdrift, noter og tavle nulstilles.")) {
      reset();
      router.push(`/case/${data.meta.id}`);
    }
  };

  const nextActions = (compact: boolean) => (
    <div className={cx("flex flex-col gap-2 sm:flex-row sm:flex-wrap", compact && "sm:justify-end")}>
      {nextCase ? (
        <ButtonLink href={`/case/${nextCase.meta.id}`} variant="primary" className="min-h-11">
          Næste sag: {nextCase.meta.title} <ArrowRight size={14} />
        </ButtonLink>
      ) : null}
      <ButtonLink href="/" variant={nextCase ? "secondary" : "primary"} className="min-h-11">
        <Home size={14} /> Til efterforskningsoversigten
      </ButtonLink>
      <Button variant="secondary" className="min-h-11" onClick={replay}>
        <RotateCcw size={14} /> Spil sagen igen
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="11 · Slutrapport · Sagen er lukket" title={s.solved ? "Sagen er opklaret" : "Sagen er ikke opklaret"} description={sol.headline} />

      {/* 1 · Verdict */}
      <Panel className={cx("mb-6 overflow-hidden", s.solved ? "border-ok/40" : "border-signal-600/60")} data-testid="verdict">
        <div className="grid grid-cols-[88px_1fr] md:grid-cols-[200px_1fr_220px]">
          <div className="relative border-r border-b border-ink-700 md:border-b-0">
            <Portrait id={culprit.portrait} />
            <div className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/90 to-transparent p-3 md:block">
              <div className="text-[10px] font-semibold tracking-[0.16em] text-signal-300 uppercase">Gerningsperson</div>
              <div className="font-semibold text-white">{culprit.name}</div>
            </div>
          </div>
          <div className="border-b border-ink-700 p-4 md:border-b-0 md:p-6">
            <div className="flex items-center gap-2">
              {s.solved ? <CheckCircle2 className="shrink-0 text-ok" /> : <XCircle className="shrink-0 text-signal-400" />}
              <span className="text-lg font-semibold text-ink-50">{s.rank}</span>
            </div>
            <p className="mt-1 text-xs text-ink-400 md:hidden">
              Gerningsperson: <span className="text-ink-100">{culprit.name}</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              {s.solved
                ? `Du pegede på den rigtige person. ${s.total >= 75 ? "Din rapport er godt underbygget og kan bære en tiltale." : "Men beviserne har huller, som en forsvarer vil bruge."}`
                : `Du pegede på ${yourCulprit?.name ?? "den forkerte person"}. Den rigtige gerningsperson går fri – indtil videre.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
              <span>Tid: <span className="text-ink-200">{formatDuration(progress.playSeconds)}</span></span>
              <span>Rigtige svar: <span className="text-ink-200">{right} af {rows.length}</span></span>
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
          <div className="col-span-2 flex items-center justify-center gap-4 bg-ink-900 p-4 md:col-span-1 md:flex-col md:gap-0 md:border-l md:border-ink-700 md:p-6">
            <div className="text-[10px] font-semibold tracking-[0.18em] text-ink-400 uppercase">Score</div>
            <div className={cx("text-6xl font-semibold tabular md:mt-1", s.solved ? "text-ink-50" : "text-signal-300")}>{s.total}</div>
            <div className="text-xs text-ink-400">af 100 point</div>
          </div>
        </div>
      </Panel>

      <DifficultyQuestion caseId={data.meta.id} submittedAt={r.submittedAt} />

      {/* 2 · Right / wrong, 3 · points */}
      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Panel>
          <PanelHeader title="Det ramte du – og det missede du" icon={<Scale size={13} />} meta={`${right} af ${rows.length} rigtige`} />
          <ul className="divide-y divide-ink-800">
            {rows.map((row) => (
              <li key={row.label} className="flex gap-3 p-4">
                <span className={cx("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full", row.ok ? "bg-ok/15 text-ok" : "bg-signal-700/30 text-signal-300")}>
                  {row.ok ? <Check size={13} aria-label="Rigtigt" /> : <X size={13} aria-label="Forkert" />}
                </span>
                <div className="min-w-0 space-y-1 text-[13px]">
                  <div className="text-sm font-medium text-ink-100">{row.label}</div>
                  <div className="text-ink-400">
                    Dit svar: <span className={row.ok ? "text-ink-100" : "text-signal-300 line-through decoration-signal-700"}>{row.yours}</span>
                  </div>
                  {!row.ok && (
                    <div className="text-ink-200">
                      <span className="text-ok">Rigtigt:</span> {row.truth}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <PanelHeader title="Sådan fik du dine point" icon={<Trophy size={13} />} />
          <ul className="space-y-3 p-4" data-testid="points-breakdown">
            {points.map((x) => (
              <li key={x.label}>
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="text-ink-200">{x.label}</span>
                  <span className="font-mono text-ink-300 tabular">
                    {x.points}/{x.max}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink-800" aria-hidden>
                  <div
                    className={cx("h-full", x.points === x.max ? "bg-ok" : x.points > 0 ? "bg-amber-cf" : "bg-ink-700")}
                    style={{ width: `${x.max ? (x.points / x.max) * 100 : 0}%` }}
                  />
                </div>
                {x.note && <p className="mt-1 text-[11px] leading-relaxed text-ink-400">{x.note}</p>}
              </li>
            ))}
            {s.hints && s.hints.used > 0 && (
              <li className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-ink-200">Konkrete hints ({s.hints.used})</span>
                <span className="font-mono text-signal-300 tabular">−{s.hints.points}</span>
              </li>
            )}
            <li className="flex items-baseline justify-between gap-3 border-t border-ink-700 pt-3 text-sm font-semibold">
              <span className="text-ink-50">I alt</span>
              <span className="font-mono text-ink-50 tabular">{s.total}/100</span>
            </li>
          </ul>
        </Panel>
      </div>

      {/* 4 · Next actions */}
      <Panel className="mb-8 flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between" data-testid="debrief-actions">
        <div>
          <div className="text-sm font-semibold text-ink-50">Hvad nu?</div>
          <div className="text-xs text-ink-400">Læs løsningen nedenfor, prøv sagen igen, eller tag den næste.</div>
        </div>
        {nextActions(true)}
      </Panel>

      {/* The full solution */}
      <h2 className="mb-3 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Løsningen</h2>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <Panel>
            <PanelHeader title="Sådan skete det" />
            <div className="space-y-3 p-4 text-sm leading-relaxed text-ink-200 md:p-5">
              {sol.summary.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="mx-4 mb-4 rounded-md border border-signal-700/50 bg-signal-700/10 p-4 md:mx-5 md:mb-5">
              <div className="mb-1 text-[11px] font-semibold tracking-[0.16em] text-signal-300 uppercase">Sagens twist</div>
              <p className="text-sm leading-relaxed text-ink-100">{sol.twist}</p>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title={sol.reconstructionTitle} />
            <ol className="space-y-3 p-4 md:p-5">
              {sol.reconstruction.map((e) => (
                <li key={e.time} className="grid gap-x-4 gap-y-0.5 border-l border-ink-700 pl-3 text-sm text-ink-200 sm:grid-cols-[7.5rem_1fr] sm:border-l-0 sm:pl-0">
                  <span className="font-mono text-[12px] text-signal-300 sm:text-right">{e.time}</span>
                  <span className="sm:border-l sm:border-ink-700 sm:pl-4">{e.text}</span>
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
            <PanelHeader title="Centrale beviser" meta="Tryk for at åbne" />
            <ul className="divide-y divide-ink-800">
              {sol.keyItemIds.map((id) => {
                const i = item(id);
                const wasCited = cited.has(id);
                const seen = progress.viewed.includes(id);
                return (
                  <li key={id}>
                    <button onClick={() => ui.openItem(id)} className="focus-ring w-full px-4 py-3 text-left hover:bg-ink-800">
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
                    <CircleSlash size={13} className="shrink-0 text-ink-400" />
                    <span className="shrink-0 font-mono text-[11px] whitespace-nowrap text-signal-400">{item(id).code}</span>
                    <span className="min-w-0">{item(id).title}</span>
                    {!progress.discovered.includes(id) && <span className="ml-auto shrink-0 text-[10px] text-ink-400">aldrig fundet</span>}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <div className="mt-8 border-t border-ink-800 pt-6">{nextActions(true)}</div>
    </>
  );
}
