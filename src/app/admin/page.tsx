"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, BarChart3, Bug, Gauge, Lock, MessageSquare, RefreshCw, Users } from "lucide-react";
import { CASES } from "@/data/cases";
import { useAuth } from "@/lib/cloud/AuthProvider";
import { getCloud } from "@/lib/cloud/client";
import { caseStats, difficultyVerdict, type CaseStats, type PlayEventRow } from "@/lib/admin/stats";
import { formatDuration, formatTimestamp, relativeTime } from "@/lib/format";
import { DIFFICULTY_LABELS } from "@/components/case/DifficultyQuestion";
import { Logo } from "@/components/ui/Logo";
import { Badge, Button, EmptyState, Panel, PanelHeader, Stat, cx } from "@/components/ui/primitives";

interface FeedbackRow {
  id: string;
  created_at: string;
  kind: string;
  rating: number | null;
  message: string;
  case_id: string | null;
  page: string | null;
  contact: string | null;
  client: string | null;
  app_version: string | null;
}

interface ErrorRow {
  id: number | string;
  created_at: string;
  message: string;
  source: string | null;
  stack: string | null;
  page: string | null;
  client: string | null;
  app_version: string | null;
}

type Period = "7" | "30" | "all";

const PERIODS: { id: Period; label: string }[] = [
  { id: "7", label: "7 dage" },
  { id: "30", label: "30 dage" },
  { id: "all", label: "Alt" },
];

const KIND_LABEL: Record<string, string> = { fejl: "Fejl", forslag: "Forslag", svaerhed: "Sværhedsgrad", andet: "Andet" };

const caseName = (id: string | null) => {
  const c = CASES.find((x) => x.meta.id === id);
  return c ? `${c.meta.number} ${c.meta.title}` : (id ?? "—");
};

const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0);
const dur = (seconds: number | null) => (seconds == null ? "—" : formatDuration(seconds));

export default function AdminPage() {
  const auth = useAuth();
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!auth.account) {
      setAdmin(null);
      return;
    }
    let live = true;
    getCloud()
      .then((sb) => sb.rpc("is_admin"))
      .then(({ data, error }) => live && setAdmin(!error && data === true))
      .catch(() => live && setAdmin(false));
    return () => {
      live = false;
    };
  }, [auth.account]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-800 bg-ink-900/60">
        <div className="mx-auto flex max-w-[1300px] items-center justify-between px-4 py-4 md:px-8">
          <Logo />
          <Link href="/konto/" className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-ink-200">
            <ArrowLeft size={13} /> Til kontoen
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1300px] px-4 py-8 md:px-8">
        <div className="mb-6">
          <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Kun for administrator</div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Alpha-dashboard</h1>
        </div>
        {!auth.configured ? (
          <Panel className="p-6 text-sm text-ink-300">Supabase er ikke slået til i denne version.</Panel>
        ) : !auth.ready || (auth.account && admin === null) ? (
          <Panel className="p-6 text-sm text-ink-400">Tjekker adgang …</Panel>
        ) : !auth.account ? (
          <Panel className="p-6 text-sm text-ink-300">
            <Link href="/konto/" className="text-signal-300 underline">Log ind</Link> med administratorkontoen for at se dashboardet.
          </Panel>
        ) : !admin ? (
          <Panel className="flex items-center gap-3 p-6 text-sm text-ink-300" data-testid="admin-denied">
            <Lock size={16} className="text-signal-400" /> Ingen adgang. Denne side er kun for spillets administrator.
          </Panel>
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}

function Dashboard() {
  const [period, setPeriod] = useState<Period>("30");
  const [events, setEvents] = useState<PlayEventRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [errors, setErrors] = useState<ErrorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadedAt, setLoadedAt] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const sb = await getCloud();
      const since = period === "all" ? "1970-01-01T00:00:00Z" : new Date(Date.now() - Number(period) * 86400000).toISOString();
      // Supabase returns at most 1000 rows per request: read the events in pages.
      const all: PlayEventRow[] = [];
      for (let from = 0; from < 50000; from += 1000) {
        const { data, error } = await sb
          .from("play_events")
          .select("created_at,session_id,case_id,kind,stage,stage_index,hint_level,score,solved,play_seconds,hints_used,rating,team,app_version")
          .gte("created_at", since)
          .order("created_at", { ascending: true })
          .range(from, from + 999);
        if (error) throw error;
        all.push(...(data as PlayEventRow[]));
        if (!data || data.length < 1000) break;
      }
      const [fb, er] = await Promise.all([
        sb.from("feedback").select("id,created_at,kind,rating,message,case_id,page,contact,client,app_version").gte("created_at", since).order("created_at", { ascending: false }).limit(500),
        sb.from("client_errors").select("id,created_at,message,source,stack,page,client,app_version").gte("created_at", since).order("created_at", { ascending: false }).limit(1000),
      ]);
      if (fb.error) throw fb.error;
      if (er.error) throw er.error;
      setEvents(all);
      setFeedback(fb.data as FeedbackRow[]);
      setErrors(er.data as ErrorRow[]);
      setLoadedAt(new Date().toISOString());
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e));
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = useMemo(() => CASES.map((c) => caseStats(c, events)), [events]);
  const players = useMemo(() => new Set(events.map((e) => e.session_id)).size, [events]);
  const submitted = stats.reduce((a, s) => a + s.submitted, 0);

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md border border-ink-700 p-1" role="group" aria-label="Periode">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={cx("rounded px-3 py-1.5 text-xs font-medium", period === p.id ? "bg-ink-700 text-ink-50" : "text-ink-400 hover:text-ink-200")}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-400">
          {loadedAt && <span>Hentet {relativeTime(loadedAt)}</span>}
          <Button onClick={() => void load()} disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Opdatér
          </Button>
        </div>
      </div>

      {loadError && (
        <Panel className="flex items-center gap-2 border-signal-600/60 p-4 text-sm text-signal-300">
          <AlertTriangle size={15} /> Kunne ikke hente data: {loadError}
        </Panel>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Spillere" value={players} sub="Anonyme browsere med mindst én sag startet" icon={<Users size={14} />} />
        <Stat label="Rapporter afleveret" value={submitted} sub={`${stats.reduce((a, s) => a + s.solved, 0)} opklaret`} icon={<BarChart3 size={14} />} />
        <Stat label="Feedback" value={feedback.length} sub={feedback[0] ? `Seneste ${relativeTime(feedback[0].created_at)}` : "Ingen endnu"} icon={<MessageSquare size={14} />} />
        <Stat label="Fejl i browseren" value={errors.length} sub={errors[0] ? `Seneste ${relativeTime(errors[0].created_at)}` : "Ingen"} icon={<Bug size={14} />} />
      </div>

      <section>
        <SectionTitle icon={<Gauge size={15} />} title="Sagerne" sub="Hvor mange gennemfører, hvor godt, hvor længe – og hvor svær spillerne synes sagen var." />
        <div className="grid gap-4 lg:grid-cols-2">
          {stats.map((s) => (
            <CaseCard key={s.caseId} s={s} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          icon={<AlertTriangle size={15} />}
          title="Hvor sidder folk fast?"
          sub="Hvert trin er sagens hint-trin i den tilsigtede rækkefølge. “Stoppet her” = sidste kendte position, ingen aktivitet i 30 min og ingen rapport afleveret. Tiderne er aktiv spilletid (uret står stille, når fanen er skjult, eller spilleren er inaktiv); “tid på trinnet” tæller kun spillere, der kom videre."
        />
        <StuckView stats={stats} />
      </section>

      <section>
        <SectionTitle icon={<MessageSquare size={15} />} title="Feedback" sub="Fra knappen “Giv feedback” i spillet." />
        <FeedbackList rows={feedback} />
      </section>

      <section>
        <SectionTitle icon={<Bug size={15} />} title="Fejl" sub="Scriptfejl fra spillernes browsere, samlet pr. fejlbesked." />
        <ErrorList rows={errors} />
      </section>
    </div>
  );
}

function SectionTitle({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="mb-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-50">
        <span className="text-signal-400">{icon}</span>
        {title}
      </h2>
      <p className="mt-0.5 text-sm text-ink-400">{sub}</p>
    </div>
  );
}

function CaseCard({ s }: { s: CaseStats }) {
  const data = CASES.find((c) => c.meta.id === s.caseId)!;
  const answers = s.difficulty.reduce((a, b) => a + b, 0);
  const verdict = difficultyVerdict(s.difficultyAvg);
  return (
    <Panel data-testid={`admin-case-${s.caseId}`}>
      <PanelHeader
        title={
          <span>
            {data.meta.number} · {data.meta.title}
          </span>
        }
        meta={data.meta.tutorial ? <Badge>Øvelse</Badge> : <Badge>Sværhed {data.meta.difficulty}/5</Badge>}
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 text-sm sm:grid-cols-4">
        <Figure label="Startet" value={s.players} />
        <Figure label="Afleveret" value={s.submitted} sub={s.players ? `${pct(s.submitted, s.players)}% af startede` : undefined} />
        <Figure label="Opklaret" value={s.submitted ? `${pct(s.solved, s.submitted)}%` : "—"} sub={s.submitted ? `${s.solved} af ${s.submitted}` : undefined} />
        <Figure label="Gns. score" value={s.avgScore == null ? "—" : Math.round(s.avgScore)} />
        <Figure
          label="Median tid"
          value={dur(s.medianSeconds)}
          sub={s.p25Seconds != null && s.p75Seconds != null ? `25–75 %: ${formatDuration(s.p25Seconds)} – ${formatDuration(s.p75Seconds)}` : undefined}
        />
        <Figure label="Tid · opklaret" value={dur(s.medianSecondsSolved)} />
        <Figure label="Tid · ikke opklaret" value={dur(s.medianSecondsUnsolved)} />
        <Figure label="Tid før de giver op" value={dur(s.medianSecondsBeforeStop)} sub="Median, sidst kendte spilletid" />
        <Figure label="Hints pr. rapport" value={s.avgHints == null ? "—" : s.avgHints.toFixed(1)} />
        <Figure label="Som hold" value={s.team} />
        <Figure label="Spillernes dom" value={verdict} sub={answers ? `${answers} svar` : undefined} />
      </div>
      <div className="border-t border-ink-800 p-4">
        <div className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Hvor svær var sagen?</div>
        <div className="space-y-1.5">
          {DIFFICULTY_LABELS.map((label, i) => (
            <div key={label} className="grid grid-cols-[110px_1fr_40px] items-center gap-2 text-xs">
              <span className="text-ink-300">{label}</span>
              <div className="h-2 overflow-hidden rounded-full bg-ink-800">
                <div className={cx("h-full rounded-full", i === 2 ? "bg-ok" : "bg-signal-500")} style={{ width: `${pct(s.difficulty[i], answers)}%` }} />
              </div>
              <span className="tabular text-right text-ink-400">{s.difficulty[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function Figure({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div>
      <div className="text-[11px] text-ink-400">{label}</div>
      <div className="tabular font-semibold text-ink-50">{value}</div>
      {sub && <div className="text-[11px] text-ink-400">{sub}</div>}
    </div>
  );
}

function StuckView({ stats }: { stats: CaseStats[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  // Until a case is picked: the most played real case (the data arrives after the first render).
  const fallback = [...stats].filter((x) => !CASES.find((c) => c.meta.id === x.caseId)?.meta.tutorial).sort((a, b) => b.players - a.players)[0] ?? stats[0];
  const caseId = picked ?? fallback.caseId;
  const setCaseId = setPicked;
  const s = stats.find((x) => x.caseId === caseId) ?? stats[0];
  const top = Math.max(1, ...s.stages.map((r) => r.reached));
  const worst = [...s.stages].sort((a, b) => b.stopped - a.stopped)[0];
  const slowest = s.stages.reduce<(typeof s.stages)[number] | null>(
    (best, r) => (r.medianSecondsSpent != null && r.medianSecondsSpent > 0 && (best == null || r.medianSecondsSpent > (best.medianSecondsSpent ?? 0)) ? r : best),
    null,
  );
  return (
    <Panel>
      <div className="flex flex-wrap gap-1 border-b border-ink-800 p-2" role="tablist">
        {stats.map((x) => (
          <button
            key={x.caseId}
            role="tab"
            aria-selected={x.caseId === caseId}
            onClick={() => setCaseId(x.caseId)}
            className={cx("rounded px-3 py-1.5 text-xs font-medium", x.caseId === caseId ? "bg-ink-700 text-ink-50" : "text-ink-400 hover:text-ink-200")}
          >
            {caseName(x.caseId)}
          </button>
        ))}
      </div>
      {s.players === 0 ? (
        <div className="p-4">
          <EmptyState title="Ingen har spillet denne sag i perioden" />
        </div>
      ) : (
        <>
          {worst && worst.stopped > 0 && (
            <div className="border-b border-ink-800 bg-signal-600/10 px-4 py-3 text-sm text-ink-200">
              Flest stopper ved <span className="font-semibold text-ink-50">trin {worst.index}: {worst.title}</span> ({worst.stopped} spiller{worst.stopped === 1 ? "" : "e"}).
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="text-[11px] tracking-wide text-ink-400 uppercase">
                <tr className="border-b border-ink-800">
                  <th className="px-4 py-2 font-medium">Trin</th>
                  <th className="px-4 py-2 font-medium">Nået hertil</th>
                  <th className="px-4 py-2 text-right font-medium">Median tid ved trin</th>
                  <th className="px-4 py-2 text-right font-medium">Median tid på trinnet</th>
                  <th className="px-4 py-2 text-right font-medium">Spiller nu</th>
                  <th className="px-4 py-2 text-right font-medium">Stoppet her</th>
                  <th className="px-4 py-2 text-right font-medium">Puf</th>
                  <th className="px-4 py-2 text-right font-medium">Konkrete hints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {s.stages.map((r) => (
                  <tr key={r.id} className={r === worst && r.stopped > 0 ? "bg-signal-600/5" : undefined}>
                    <td className="px-4 py-2 text-ink-200">
                      <span className="mr-2 font-mono text-xs text-ink-400">{r.index}</span>
                      {r.title}
                    </td>
                    <td className="w-[28%] px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-800">
                          <div className="h-full rounded-full bg-signal-500" style={{ width: `${pct(r.reached, top)}%` }} />
                        </div>
                        <span className="tabular w-8 text-right text-xs text-ink-300">{r.reached}</span>
                      </div>
                    </td>
                    <td className="tabular px-4 py-2 text-right whitespace-nowrap text-ink-300">{r.medianSecondsAt == null ? "—" : formatDuration(r.medianSecondsAt)}</td>
                    <td
                      className={cx("tabular px-4 py-2 text-right whitespace-nowrap", r === slowest ? "font-semibold text-amber-cf" : "text-ink-300")}
                      title={r === slowest ? "Det trin spillerne bruger længst tid på" : undefined}
                    >
                      {r.medianSecondsSpent == null ? "—" : formatDuration(r.medianSecondsSpent)}
                    </td>
                    <td className="tabular px-4 py-2 text-right text-ink-300">{r.playing || ""}</td>
                    <td className={cx("tabular px-4 py-2 text-right", r.stopped ? "font-semibold text-signal-300" : "text-ink-400")}>{r.stopped || ""}</td>
                    <td className="tabular px-4 py-2 text-right text-ink-300">{r.nudges || ""}</td>
                    <td className="tabular px-4 py-2 text-right text-ink-300">{r.concrete || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}

function FeedbackList({ rows }: { rows: FeedbackRow[] }) {
  const [kind, setKind] = useState("alle");
  const shown = kind === "alle" ? rows : rows.filter((r) => r.kind === kind);
  return (
    <Panel>
      <div className="flex flex-wrap gap-1 border-b border-ink-800 p-2">
        {["alle", "fejl", "forslag", "svaerhed", "andet"].map((k) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className={cx("rounded px-3 py-1.5 text-xs font-medium", kind === k ? "bg-ink-700 text-ink-50" : "text-ink-400 hover:text-ink-200")}
          >
            {k === "alle" ? "Alle" : KIND_LABEL[k]} ({k === "alle" ? rows.length : rows.filter((r) => r.kind === k).length})
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="p-4">
          <EmptyState title="Ingen feedback i perioden" />
        </div>
      ) : (
        <ul className="divide-y divide-ink-800" data-testid="admin-feedback">
          {shown.map((f) => (
            <li key={f.id} className="p-4">
              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-400">
                <Badge tone={f.kind === "fejl" ? "red" : "neutral"}>{KIND_LABEL[f.kind] ?? f.kind}</Badge>
                {f.rating != null && <span className="text-ink-300">{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</span>}
                <span>{formatTimestamp(f.created_at)}</span>
                {f.case_id && <span>· {caseName(f.case_id)}</span>}
                {f.page && <span className="font-mono">· {f.page}</span>}
                {f.app_version && <span>· {f.app_version}</span>}
              </div>
              <p className="text-sm whitespace-pre-wrap text-ink-100 [overflow-wrap:anywhere]">{f.message}</p>
              <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-ink-400">
                {f.contact && <span>Kontakt: <span className="text-ink-200 select-all">{f.contact}</span></span>}
                {f.client && <span className="truncate" title={f.client}>{browserName(f.client)}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ErrorList({ rows }: { rows: ErrorRow[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, { message: string; count: number; last: ErrorRow; pages: Set<string>; browsers: Set<string> }>();
    for (const r of rows) {
      const g = m.get(r.message) ?? { message: r.message, count: 0, last: r, pages: new Set<string>(), browsers: new Set<string>() };
      g.count++;
      if (r.created_at > g.last.created_at) g.last = r;
      if (r.page) g.pages.add(r.page);
      if (r.client) g.browsers.add(browserName(r.client));
      m.set(r.message, g);
    }
    return [...m.values()].sort((a, b) => b.count - a.count || b.last.created_at.localeCompare(a.last.created_at));
  }, [rows]);
  if (groups.length === 0)
    return (
      <Panel className="p-4">
        <EmptyState title="Ingen fejl i perioden" />
      </Panel>
    );
  return (
    <Panel>
      <ul className="divide-y divide-ink-800" data-testid="admin-errors">
        {groups.map((g) => (
          <li key={g.message} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="font-mono text-[13px] text-signal-300 [overflow-wrap:anywhere]">{g.message}</div>
              <Badge tone="red">{g.count}×</Badge>
            </div>
            <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-ink-400">
              <span>Seneste {formatTimestamp(g.last.created_at)}</span>
              <span>Sider: {[...g.pages].slice(0, 5).join(", ") || "—"}</span>
              <span>Browsere: {[...g.browsers].join(", ") || "—"}</span>
              {g.last.app_version && <span>{g.last.app_version}</span>}
            </div>
            {g.last.stack && (
              <details className="mt-2">
                <summary className="cursor-pointer text-[11px] text-ink-400 hover:text-ink-200">Vis stack</summary>
                <pre className="mt-1 max-h-60 overflow-auto rounded bg-ink-900 p-2 text-[11px] text-ink-300">{g.last.stack}</pre>
              </details>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function browserName(ua: string): string {
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return os ? `${br} · ${os}` : br;
}
