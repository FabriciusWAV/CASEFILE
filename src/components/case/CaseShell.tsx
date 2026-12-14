"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen, Clock, FileSearch, FileText, Fingerprint, FolderOpen, Gavel, LayoutGrid, Map, Menu,
  MessagesSquare, NotebookPen, Route, Skull, UserRound, Users, X, ChevronLeft, MapPinned, Lightbulb, CircleHelp, MessageSquareText,
} from "lucide-react";
import { useCase } from "@/lib/game/store";
import { formatClock } from "@/lib/format";
import { IDLE_LIMIT, isVideoPlaying } from "@/lib/game/playtime";
import { victimRole } from "@/lib/game/victimRole";
import { Logo } from "@/components/ui/Logo";
import { Badge, cx } from "@/components/ui/primitives";
import { CaseUIContext } from "./CaseContext";
import { ItemViewer } from "./ItemViewer";
import { Notebook } from "./Notebook";
import { HintDialog } from "./HintDialog";
import { IntroDialog, introSeen } from "./IntroDialog";
import { TutorialCoach } from "./TutorialCoach";
import { FeedbackDialog } from "@/components/ui/FeedbackDialog";
import { AmbienceToggle } from "./AmbienceToggle";
import { TeamButton } from "@/components/collab/Chat";
import { TeamReportSync } from "@/components/collab/TeamReport";
import { useRoom } from "@/lib/collab/RoomProvider";
import { RoomBadge } from "@/components/collab/RoomPanel";

export const SECTIONS = [
  { slug: "", label: "Sagsoverblik", icon: FolderOpen, n: 1 },
  { slug: "scene", label: "Gerningssted", icon: Map, n: 2 },
  { slug: "victim", label: "Offer", icon: Skull, n: 3 },
  { slug: "suspects", label: "Mistænkte", icon: Users, n: 4 },
  { slug: "evidence", label: "Beviser", icon: Fingerprint, n: 5 },
  { slug: "documents", label: "Dokumenter", icon: FileText, n: 6 },
  { slug: "interrogations", label: "Afhøringer", icon: MessagesSquare, n: 7 },
  { slug: "timeline", label: "Tidslinje", icon: Route, n: 8 },
  { slug: "map", label: "Efterforskningskort", icon: MapPinned, n: 9 },
  { slug: "board", label: "Efterforskningstavle", icon: LayoutGrid, n: 10 },
  { slug: "report", label: "Slutrapport", icon: Gavel, n: 11 },
] as const;

export function CaseShell({ caseId, children }: { caseId: string; children: React.ReactNode }) {
  const { ready, data, progress, start, tick } = useCase(caseId);
  const pathname = usePathname();
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  // Opening a case directly via URL starts the investigation.
  useEffect(() => {
    if (ready && progress.status === "not_started") start();
  }, [ready, progress.status, start]);

  // Track the last user activity so idle time is not counted as playtime.
  const lastActivity = useRef(0);
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    lastActivity.current = Date.now();
    const mark = () => {
      lastActivity.current = Date.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") mark();
    };
    const opts: AddEventListenerOptions = { passive: true, capture: true };
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"] as const;
    for (const e of events) window.addEventListener(e, mark, opts);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      for (const e of events) window.removeEventListener(e, mark, opts);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Playtime: counts while the tab is visible and the player is not idle.
  useEffect(() => {
    if (!ready || progress.status !== "active") return;
    const id = setInterval(() => {
      if (isVideoPlaying()) lastActivity.current = Date.now();
      const isIdle = Date.now() - lastActivity.current >= IDLE_LIMIT;
      setIdle(isIdle);
      if (!isIdle && document.visibilityState === "visible") tick(1);
    }, 1000);
    return () => clearInterval(id);
  }, [ready, progress.status, tick]);
  const clockPaused = idle && progress.status === "active";

  useEffect(() => setNavOpen(false), [pathname]);

  // First visit: a short how-to-play guide (once per browser). The practice case has its own guide.
  const tutorial = Boolean(data?.meta.tutorial);
  useEffect(() => {
    if (ready && !tutorial && !introSeen()) setIntroOpen(true);
  }, [ready, tutorial]);

  const { setView } = useRoom();
  useEffect(() => {
    const slug = pathname.split(`/case/${caseId}`)[1]?.split("/").filter(Boolean)[0] ?? "overview";
    setView(slug);
  }, [pathname, caseId, setView]);

  const openItem = useCallback((id: string) => setOpenItemId(id), []);
  const closeItem = useCallback(() => setOpenItemId(null), []);
  const openNotebook = useCallback(() => setNotebookOpen(true), []);

  if (!data) return <div className="p-10 text-ink-300">Sagen findes ikke.</div>;
  if (!ready) return <div className="grid min-h-screen place-items-center font-mono text-xs tracking-widest text-ink-400 uppercase">Indlæser sagsmappe …</div>;

  const base = `/case/${caseId}`;
  const newItems = progress.discovered.filter((id) => !progress.viewed.includes(id));
  const newEvidence = newItems.filter((id) => data.items.find((i) => i.id === id)?.kind === "evidence").length;
  const newDocs = newItems.length - newEvidence;
  const badges: Record<string, number> = { evidence: newEvidence, documents: newDocs };

  const nav = (
    <nav className="flex flex-col gap-0.5 px-2">
      {SECTIONS.map((s) => {
        const href = s.slug ? `${base}/${s.slug}` : base;
        const active = s.slug ? pathname.startsWith(href) : pathname === base;
        const Icon = s.slug === "victim" && data.meta.tutorial ? UserRound : s.icon;
        const count = badges[s.slug] ?? 0;
        return (
          <Link
            key={s.slug}
            href={href}
            className={cx(
              "focus-ring group flex items-center gap-3 rounded-[4px] px-3 py-2 text-[13px] transition-colors",
              active ? "bg-ink-750 text-ink-50" : "text-ink-300 hover:bg-ink-800 hover:text-ink-100",
            )}
          >
            <span className={cx("w-4 font-mono text-[10px] tabular", active ? "text-signal-400" : "text-ink-400")}>{String(s.n).padStart(2, "0")}</span>
            <Icon size={15} className={active ? "text-signal-400" : "text-ink-400 group-hover:text-ink-200"} />
            <span className="flex-1">{s.slug === "victim" ? victimRole(data.meta.crimeType).nav : s.label}</span>
            {count > 0 && <span className="rounded-full bg-signal-600 px-1.5 text-[10px] font-semibold text-white tabular">{count}</span>}
            {s.slug === "report" && progress.status === "closed" && <Badge tone="green">Indsendt</Badge>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <CaseUIContext.Provider value={{ caseId, openItem, openNotebook }}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={cx(
            "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-ink-800 bg-ink-900 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            navOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between px-4 py-4">
            <Link href="/" className="focus-ring rounded">
              <Logo size="sm" />
            </Link>
            <button className="lg:hidden text-ink-300" onClick={() => setNavOpen(false)} aria-label="Luk menu">
              <X size={18} />
            </button>
          </div>
          <div className="mx-4 mb-4 rounded-[4px] border border-ink-700 bg-ink-850 p-3">
            <div className="font-mono text-[10px] tracking-widest text-signal-400">{data.meta.number}</div>
            <div className="mt-0.5 text-sm font-semibold text-ink-50">{data.meta.title}</div>
            <div className="mt-1 font-mono text-[10px] text-ink-400">{data.overview.keyFacts[0][1]}</div>
          </div>
          <div className="mx-4 mb-3">
            <RoomBadge />
          </div>
          <div className="flex-1 overflow-y-auto">{nav}</div>
          <div className="space-y-2 border-t border-ink-800 p-3">
            <button
              onClick={openNotebook}
              className="focus-ring flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-300 hover:bg-ink-800 hover:text-ink-100"
            >
              <NotebookPen size={15} /> Notesbog
            </button>
            {!progress.report && (
              <button
                onClick={() => {
                  setHintOpen(true);
                  setNavOpen(false);
                }}
                data-testid="hint-button"
                className="focus-ring flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-300 hover:bg-ink-800 hover:text-ink-100"
              >
                <Lightbulb size={15} /> Hint
              </button>
            )}
            <button
              onClick={() => {
                setIntroOpen(true);
                setNavOpen(false);
              }}
              data-testid="intro-button"
              className="focus-ring flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-300 hover:bg-ink-800 hover:text-ink-100"
            >
              <CircleHelp size={15} /> Sådan spiller du
            </button>
            <button
              onClick={() => {
                setFeedbackOpen(true);
                setNavOpen(false);
              }}
              data-testid="feedback-button"
              className="focus-ring flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-300 hover:bg-ink-800 hover:text-ink-100"
            >
              <MessageSquareText size={15} /> Giv feedback
            </button>
            <Link href="/" className="focus-ring flex items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-400 hover:bg-ink-800 hover:text-ink-100">
              <ChevronLeft size={15} /> Til oversigten
            </Link>
          </div>
        </aside>
        {navOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setNavOpen(false)} />}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b border-ink-800 bg-ink-950/85 px-4 backdrop-blur">
            <button className="text-ink-300 lg:hidden" onClick={() => setNavOpen(true)} aria-label="Åbn menu">
              <Menu size={18} />
            </button>
            <div className="hidden items-center gap-2 font-mono text-[11px] tracking-wider text-ink-400 sm:flex">
              <FileSearch size={13} /> {data.meta.journal}
              <span className="text-ink-400">/</span>
              <span className="text-ink-200">{SECTIONS.find((s) => (s.slug ? pathname.startsWith(`${base}/${s.slug}`) : pathname === base))?.label}</span>
            </div>
            <div className="ml-auto flex items-center gap-4 text-xs">
              <span className="hidden items-center gap-1.5 text-ink-400 sm:flex">
                <BookOpen size={13} />
                <span className="tabular">
                  {progress.viewed.length}/{data.items.length}
                </span>
                materiale gennemgået
              </span>
              <TeamButton />
              <AmbienceToggle />
              <span
                data-testid="play-clock"
                data-idle={clockPaused ? "true" : "false"}
                title={clockPaused ? "Timeren er sat på pause – ingen aktivitet" : undefined}
                aria-label={clockPaused ? `Spilletid ${formatClock(progress.playSeconds)} – timeren er sat på pause, ingen aktivitet` : undefined}
                className={cx("flex items-center gap-1.5 font-mono tabular transition-colors", clockPaused ? "text-ink-500" : "text-ink-300")}
              >
                <Clock size={13} className={progress.status === "active" && !clockPaused ? "text-signal-400" : ""} />
                {formatClock(progress.playSeconds)}
              </span>
              {progress.status === "closed" ? <Badge tone="green">Afsluttet</Badge> : <Badge tone="red">Aktiv</Badge>}
            </div>
          </header>
          <main
            key={pathname}
            className={cx(
              "w-full flex-1 animate-fade-in",
              pathname.replace(/\/$/, "").endsWith("/map") ? "min-h-0" : "mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8",
              // The practice case's floating coach covers the bottom of the page on phones.
              data.meta.tutorial && !pathname.replace(/\/$/, "").endsWith("/map") && "max-md:pb-72",
            )}
          >
            {children}
          </main>
        </div>
      </div>
      {openItemId && <ItemViewer caseId={caseId} itemId={openItemId} onClose={closeItem} />}
      <TeamReportSync caseId={caseId} />
      {data.meta.tutorial && <TutorialCoach caseId={caseId} />}
      {introOpen && <IntroDialog task={data.overview.task} onClose={() => setIntroOpen(false)} />}
      {hintOpen && <HintDialog caseId={caseId} onClose={() => setHintOpen(false)} />}
      {feedbackOpen && <FeedbackDialog caseId={caseId} onClose={() => setFeedbackOpen(false)} />}
      {notebookOpen && <Notebook caseId={caseId} onClose={() => setNotebookOpen(false)} onOpenItem={(id) => { setNotebookOpen(false); setOpenItemId(id); }} />}
    </CaseUIContext.Provider>
  );
}
