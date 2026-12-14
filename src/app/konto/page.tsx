"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, BarChart3, CheckCircle2, CloudOff, Cloud, KeyRound, LogOut, Mail, RefreshCw, Trophy, UserRound, Users } from "lucide-react";
import { CASES, REAL_CASES } from "@/data/cases";
import { useGame } from "@/lib/game/store";
import { authErrorText, useAuth } from "@/lib/cloud/AuthProvider";
import { getCloud } from "@/lib/cloud/client";
import { useSync } from "@/lib/cloud/CloudSync";
import { formatDuration, relativeTime } from "@/lib/format";
import { Logo } from "@/components/ui/Logo";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { Badge, Button, Panel, PanelHeader, Stat } from "@/components/ui/primitives";

const inputCls = "focus-ring w-full rounded-[4px] border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-ink-100";

export default function AccountPage() {
  const auth = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-800 bg-ink-900/60">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" aria-label="CASEFILE – til oversigten" className="focus-ring rounded">
            <Logo />
          </Link>
          <Link href="/" className="focus-ring flex min-h-10 items-center gap-1.5 rounded px-2 text-xs text-ink-300 hover:text-ink-100">
            <ArrowLeft size={14} /> Til oversigten
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1100px] px-4 py-8 md:px-8">
        <div className="mb-6">
          <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Efterforskerprofil</div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Konto</h1>
          {auth.configured && auth.ready && !auth.account && !auth.recovering && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-300">
              <strong className="text-ink-100">En konto er valgfri.</strong> Du kan spille alle sager uden. Log ind, hvis du vil gemme din fremdrift i skyen og
              fortsætte på en anden enhed.
            </p>
          )}
        </div>
        {!auth.configured ? (
          <Panel className="p-6 text-sm text-ink-300">Konti er ikke slået til i denne version. Din fremdrift gemmes i denne browser.</Panel>
        ) : !auth.ready ? (
          <Panel className="p-6 text-sm text-ink-400">Henter konto …</Panel>
        ) : auth.recovering ? (
          <NewPassword />
        ) : auth.account ? (
          <SignedIn />
        ) : (
          <SignInForms />
        )}
        <div className="mt-8">
          <CaseOverview />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function SignInForms() {
  const { signIn, signUp, sendReset } = useAuth();
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (mode === "up" && password.length < 8) return setError("Adgangskoden skal være mindst 8 tegn.");
    if (mode === "up" && !adult) return setError("Du skal være mindst 15 år og acceptere vilkårene for at oprette en konto.");
    setBusy(true);
    try {
      if (mode === "in") await signIn(email, password);
      else if (mode === "up") {
        const pending = await signUp(email, password, name || "Efterforsker");
        if (pending) setNotice("Kontoen er oprettet. Tjek din e-mail, og klik på linket for at bekræfte den. Derefter kan du logge ind.");
      } else {
        await sendReset(email);
        setNotice("Hvis der findes en konto med den e-mail, har vi sendt et link til at vælge en ny adgangskode.");
      }
    } catch (err) {
      setError(authErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const tab = (m: typeof mode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => {
        setMode(m);
        setError("");
        setNotice("");
      }}
      className={`focus-ring min-h-11 border-b-2 px-4 py-2 text-sm ${mode === m ? "border-signal-500 text-ink-50" : "border-transparent text-ink-400 hover:text-ink-200"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
      <Panel>
        <div className="flex border-b border-ink-800 px-2" role="tablist" aria-label="Log ind eller opret konto">
          {tab("in", "Log ind")}
          {tab("up", "Opret konto")}
        </div>
        <form onSubmit={submit} className="space-y-4 p-5" data-testid="auth-form">
          {mode === "reset" && <p className="text-sm text-ink-300">Skriv din e-mail, så sender vi et link til at vælge en ny adgangskode.</p>}
          {mode === "up" && (
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-xs text-ink-400">
                <UserRound size={13} /> Navn (vises for dit hold)
              </span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={inputCls} data-testid="auth-name" />
            </label>
          )}
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs text-ink-400">
              <Mail size={13} /> E-mail
            </span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} data-testid="auth-email" />
          </label>
          {mode !== "reset" && (
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-xs text-ink-400">
                <KeyRound size={13} /> Adgangskode{mode === "up" && " (mindst 8 tegn)"}
              </span>
              <input
                type="password"
                required
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                data-testid="auth-password"
              />
            </label>
          )}
          {mode === "up" && (
            <label className="flex items-start gap-2.5 text-sm text-ink-300">
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-0.5 h-4 w-4 accent-signal-500" data-testid="auth-adult" />
              <span>
                Jeg er mindst 15 år og accepterer{" "}
                <Link href="/om/#vilkaar" className="text-signal-300 underline underline-offset-2">
                  vilkårene
                </Link>{" "}
                og{" "}
                <Link href="/om/#privatliv" className="text-signal-300 underline underline-offset-2">
                  privatlivsteksten
                </Link>
                .
              </span>
            </label>
          )}
          {error && (
            <p className="rounded-[4px] border border-signal-700/60 bg-signal-700/15 px-3 py-2 text-sm text-signal-200" data-testid="auth-error">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-[4px] border border-ok/30 bg-ok/10 px-3 py-2 text-sm text-ok" data-testid="auth-notice">
              {notice}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" type="submit" disabled={busy} className="min-h-11" data-testid="auth-submit">
              {busy ? "Vent …" : mode === "in" ? "Log ind" : mode === "up" ? "Opret konto" : "Send link"}
            </Button>
            {mode === "in" && (
              <button type="button" onClick={() => setMode("reset")} className="focus-ring min-h-10 rounded px-1 text-xs text-ink-400 underline-offset-2 hover:text-ink-200 hover:underline">
                Glemt adgangskode?
              </button>
            )}
            {mode === "reset" && (
              <button type="button" onClick={() => setMode("in")} className="focus-ring min-h-10 rounded px-1 text-xs text-ink-400 hover:text-ink-200">
                Tilbage til log ind
              </button>
            )}
          </div>
        </form>
      </Panel>
      <Panel className="p-5 text-sm leading-relaxed text-ink-300">
        <div className="mb-2 flex items-center gap-2 font-medium text-ink-100">
          <Cloud size={15} className="text-signal-400" /> Hvad giver en konto?
        </div>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Din fremdrift gemmes i skyen, så du kan fortsætte på en anden computer eller telefon.</li>
          <li>Du får en oversigt over de sager, du har afsluttet, med point og spilletid.</li>
          <li>Dit navn bruges, når du efterforsker sammen med et hold.</li>
        </ul>
        <p className="mt-3 text-ink-400">Uden konto gemmes alt i denne browser. Det, du allerede har lavet her, bliver lagt ind på kontoen, når du logger ind – du mister ikke noget.</p>
      </Panel>
    </div>
  );
}

function NewPassword() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Panel className="max-w-md">
      <PanelHeader title="Vælg en ny adgangskode" icon={<KeyRound size={13} />} />
      <form
        className="space-y-4 p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          if (password.length < 8) return setError("Adgangskoden skal være mindst 8 tegn.");
          setBusy(true);
          try {
            await updatePassword(password);
          } catch (err) {
            setError(authErrorText(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="Mindst 8 tegn" />
        {error && <p className="text-sm text-signal-300">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy}>
          Gem adgangskode
        </Button>
      </form>
    </Panel>
  );
}

function SignedIn() {
  const { account, signOut, deleteAccount } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const { resetAll } = useGame();
  const sync = useSync();
  const [busy, setBusy] = useState(false);
  if (!account) return null;

  const status =
    sync.state === "syncing"
      ? "Synkroniserer …"
      : sync.state === "error"
        ? "Kunne ikke synkronisere. Fremdriften er gemt i browseren og sendes, når forbindelsen er tilbage."
        : sync.lastSync
          ? `Synkroniseret ${relativeTime(new Date(sync.lastSync).toISOString())}`
          : "Venter …";

  return (
    <Panel data-testid="account-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full border border-ink-600 bg-ink-800 text-lg font-semibold text-ink-100">
            {(account.name || account.email).charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-ink-50" data-testid="account-name">
              {account.name || "Efterforsker"}
            </div>
            <div className="text-xs text-ink-400">{account.email}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`flex items-center gap-1.5 text-xs ${sync.state === "error" ? "text-signal-300" : "text-ink-400"}`} data-testid="sync-status" data-state={sync.state}>
            {sync.state === "error" ? <CloudOff size={13} /> : <Cloud size={13} className="text-ok" />} {status}
          </span>
          <Button onClick={sync.syncNow} disabled={sync.state === "syncing"} data-testid="sync-now">
            <RefreshCw size={14} /> Synkronisér nu
          </Button>
          <Button
            variant="ghost"
            disabled={busy}
            data-testid="sign-out"
            onClick={async () => {
              if (!confirm("Log ud? Fremdriften er gemt på kontoen og fjernes fra denne browser.")) return;
              setBusy(true);
              await sync.flush().catch(() => {});
              await signOut();
              resetAll();
              setBusy(false);
            }}
          >
            <LogOut size={14} /> Log ud
          </Button>
        </div>
      </div>
      <AdminLink />
      <div className="border-t border-ink-700 px-5 py-3 text-xs text-ink-400">
        {!deleting ? (
          <button className="focus-ring rounded text-ink-400 underline-offset-2 hover:text-signal-300 hover:underline" onClick={() => setDeleting(true)} data-testid="delete-account">
            Slet konto og data
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-signal-300">Kontoen, al gemt fremdrift og dine resultater slettes permanent. Det kan ikke fortrydes.</span>
            <Button
              variant="primary"
              disabled={busy}
              data-testid="confirm-delete-account"
              onClick={async () => {
                setBusy(true);
                setDeleteError("");
                try {
                  await deleteAccount();
                  resetAll();
                } catch (e) {
                  setDeleteError(e instanceof Error ? e.message : String(e));
                }
                setBusy(false);
              }}
            >
              Ja, slet alt
            </Button>
            <Button variant="ghost" onClick={() => setDeleting(false)}>
              Annullér
            </Button>
            {deleteError && <span className="text-signal-300">Kunne ikke slette: {deleteError}</span>}
          </div>
        )}
      </div>
    </Panel>
  );
}

function CaseOverview() {
  const { save, ready } = useGame();
  const meta = (id: string) => CASES.find((c) => c.meta.id === id)?.meta;
  // The practice case is not part of the statistics or the list of closed cases.
  const history = [...(save.history ?? [])].filter((h) => !meta(h.caseId)?.tutorial).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const best = new Map<string, number>();
  history.forEach((h) => best.set(h.caseId, Math.max(best.get(h.caseId) ?? 0, h.total)));
  const solvedCases = new Set(history.filter((h) => h.solved).map((h) => h.caseId));

  return (
    <section data-testid="case-overview">
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Indsendte rapporter" value={ready ? history.length : "–"} sub="Alle forsøg" icon={<Award size={14} />} />
        <Stat label="Opklarede sager" value={ready ? `${solvedCases.size} / ${REAL_CASES.length}` : "–"} sub="Mindst én korrekt rapport" icon={<CheckCircle2 size={14} />} />
        <Stat label="Bedste point" value={ready && best.size ? Math.max(...best.values()) : "–"} sub="Af 100" icon={<Trophy size={14} />} />
        <Stat label="Spilletid i alt" value={ready ? formatDuration(history.reduce((n, h) => n + h.playSeconds, 0)) : "–"} sub="Afsluttede sager" icon={<Users size={14} />} />
      </div>
      <Panel>
        <PanelHeader title="Afsluttede sager" icon={<Award size={13} />} meta={history.length ? `${history.length} rapport${history.length === 1 ? "" : "er"}` : undefined} />
        {!ready ? null : history.length === 0 ? (
          <div className="p-6 text-center text-sm text-ink-400">Du har ikke afsluttet en sag endnu. Når du har indsendt en slutrapport, kan du se dit resultat her.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-800 text-left text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
                  <th className="px-4 py-2.5">Sag</th>
                  <th className="hidden px-4 py-2.5 sm:table-cell">Indsendt</th>
                  <th className="px-4 py-2.5">Resultat</th>
                  <th className="px-4 py-2.5 text-right">Point</th>
                  <th className="hidden px-4 py-2.5 sm:table-cell">Bedømmelse</th>
                  <th className="px-4 py-2.5 text-right">Spilletid</th>
                  <th className="hidden px-4 py-2.5 text-right sm:table-cell">Hints</th>
                  <th className="hidden px-4 py-2.5 sm:table-cell">Spillet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800">
                {history.map((h) => {
                  const m = meta(h.caseId);
                  return (
                    <tr key={`${h.caseId}-${h.submittedAt}`} data-testid="history-row">
                      <td className="px-4 py-3">
                        <div className="font-mono text-[10.5px] tracking-[0.15em] text-signal-400">{m?.number ?? h.caseId}</div>
                        <div className="text-ink-100">{m?.title ?? "Ukendt sag"}</div>
                      </td>
                      <td className="hidden px-4 py-3 text-ink-300 sm:table-cell">{new Date(h.submittedAt).toLocaleDateString("da-DK", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td className="px-4 py-3">{h.solved ? <Badge tone="green">Opklaret</Badge> : <Badge tone="red">Ikke opklaret</Badge>}</td>
                      <td className="tabular px-4 py-3 text-right font-semibold text-ink-50">{h.total}</td>
                      <td className="hidden px-4 py-3 text-ink-300 sm:table-cell">{h.rank}</td>
                      <td className="tabular px-4 py-3 text-right text-ink-300">{formatDuration(h.playSeconds)}</td>
                      <td className="tabular hidden px-4 py-3 text-right text-ink-300 sm:table-cell">{h.hintsUsed}</td>
                      <td className="hidden px-4 py-3 text-ink-300 sm:table-cell">{h.team ? "Hold" : "Alene"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </section>
  );
}

/** Shown only to the game's administrator (checked by the database, not the browser). */
function AdminLink() {
  const { account } = useAuth();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    if (!account) return;
    let live = true;
    getCloud()
      .then((sb) => sb.rpc("is_admin"))
      .then(({ data }) => live && setAdmin(data === true))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [account]);
  if (!admin) return null;
  return (
    <div className="border-t border-ink-700 px-5 py-3">
      <Link href="/admin/" className="inline-flex items-center gap-2 text-sm font-medium text-signal-300 hover:text-signal-200" data-testid="admin-link">
        <BarChart3 size={15} /> Alpha-dashboard – statistik, feedback og fejl
      </Link>
    </div>
  );
}
