"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen, Clock, Ellipsis, FileSearch, FileText, Fingerprint, FolderOpen, Gavel, LayoutGrid, Map, Menu,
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

  // The mobile drawer closes with Escape like the other overlays.
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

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
  const openNotebook = useCallback(() => {
    setNotebookOpen(true);
    setNavOpen(false);
  }, []);
  const openHint = useCallback(() => {
    setHintOpen(true);
    setNavOpen(false);
  }, []);

  if (!data) return <div className="p-10 text-ink-300">Sagen findes ikke.</div>;
  if (!ready) return <div className="grid min-h-screen place-items-center font-mono text-xs tracking-widest text-ink-400 uppercase">Indlæser sagsmappe …</div>;

  const base = `/case/${caseId}`;
  const newItems = progress.discovered.filter((id) => !progress.viewed.includes(id));
  const newEvidence = newItems.filter((id) => data.items.find((i) => i.id === id)?.kind === "evidence").length;
  const newDocs = newItems.length - newEvidence;
  const badges: Record<string, number> = { evidence: newEvidence, documents: newDocs };
  const totalNew = newEvidence + newDocs;
  const route = pathname.replace(/\/$/, "");
  const onMap = route.endsWith("/map");
  const current = SECTIONS.find((s) => (s.slug ? pathname.startsWith(`${base}/${s.slug}`) : route === base));
  const sectionLabel = (s: (typeof SECTIONS)[number]) => (s.slug === "victim" ? victimRole(data.meta.crimeType).nav : s.label);
  const canHint = !progress.report;
  const newLabel = (n: number) => `${n} ${n === 1 ? "nyt" : "nye"} – ikke åbnet endnu`;

  const nav = (
    <nav className="flex flex-col gap-0.5 px-2" aria-label="Sagens afsnit">
      {SECTIONS.map((s) => {
        const href = s.slug ? `${base}/${s.slug}` : base;
        const active = s === current;
        const Icon = s.slug === "victim" && data.meta.tutorial ? UserRound : s.icon;
        const count = badges[s.slug] ?? 0;
        return (
          <Link
            key={s.slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "focus-ring group relative flex items-center gap-3 rounded-[4px] px-3 py-2 text-[13px] transition-colors max-lg:min-h-11",
              active ? "bg-ink-750 text-ink-50" : "text-ink-300 hover:bg-ink-800 hover:text-ink-100",
            )}
          >
            {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-signal-500" />}
            <span className={cx("w-4 font-mono text-[10px] tabular", active ? "text-signal-400" : "text-ink-400")}>{String(s.n).padStart(2, "0")}</span>
            <Icon size={15} className={active ? "text-signal-400" : "text-ink-400 group-hover:text-ink-200"} />
            <span className="flex-1">{sectionLabel(s)}</span>
            {count > 0 && (
              <span title={newLabel(count)} className="rounded-full bg-signal-600 px-1.5 text-[10px] font-semibold text-white tabular">
                {count}
                <span className="sr-only"> {count === 1 ? "nyt" : "nye"}, ikke åbnet endnu</span>
              </span>
            )}
            {s.slug === "report" && progress.status === "closed" && <Badge tone="green">Indsendt</Badge>}
          </Link>
        );
      })}
      {totalNew > 0 && (
        <p className="px-3 pt-2 text-[11px] leading-snug text-ink-400">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-signal-600 align-middle" aria-hidden /> Rødt tal = nyt materiale, du ikke har åbnet.
        </p>
      )}
    </nav>
  );

  const toolBtn = "focus-ring flex w-full items-center gap-2 rounded-[4px] px-3 py-2 text-[13px] text-ink-300 hover:bg-ink-800 hover:text-ink-100 max-lg:min-h-11";

  return (
    <CaseUIContext.Provider value={{ caseId, openItem, openNotebook, openHint }}>
      <div className="flex min-h-screen">
        {/* Sidebar (a drawer on phones and tablets) */}
        <aside
          aria-label="Sagsmenu"
          className={cx(
            "fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-ink-800 bg-ink-900 transition-[transform,visibility] lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0",
            navOpen ? "translate-x-0" : "-translate-x-full max-lg:invisible",
          )}
        >
          <div className="flex items-center justify-between px-4 py-3 lg:py-4">
            <Link href="/" className="focus-ring rounded">
              <Logo size="sm" />
            </Link>
            <button
              className="focus-ring -mr-2 grid h-10 w-10 place-items-center rounded text-ink-300 hover:bg-ink-800 hover:text-ink-50 lg:hidden"
              onClick={() => setNavOpen(false)}
              aria-label="Luk menu"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="mx-4 mb-4 rounded-[4px] border border-ink-700 bg-ink-850 p-3">
              <div className="font-mono text-[10px] tracking-widest text-signal-400">{data.meta.number}</div>
              <div className="mt-0.5 text-sm font-semibold text-ink-50">{data.meta.title}</div>
              <div className="mt-1 font-mono text-[10px] text-ink-400">{data.overview.keyFacts[0][1]}</div>
            </div>
            <div className="mx-4 mb-3">
              <RoomBadge />
            </div>
            {nav}
          </div>
          <div className="space-y-0.5 border-t border-ink-800 p-3">
            <button onClick={openNotebook} className={toolBtn}>
              <NotebookPen size={15} /> Notesbog
            </button>
            {canHint && (
              <button onClick={openHint} data-testid="hint-button" className={toolBtn}>
                <Lightbulb size={15} /> <span className="flex-1 text-left">Hint</span>
                <span className="text-[11px] text-ink-400">sidder du fast?</span>
              </button>
            )}
            <button
              onClick={() => {
                setIntroOpen(true);
                setNavOpen(false);
              }}
              data-testid="intro-button"
              className={toolBtn}
            >
              <CircleHelp size={15} /> Sådan spiller du
            </button>
            <button
              onClick={() => {
                setFeedbackOpen(true);
                setNavOpen(false);
              }}
              data-testid="feedback-button"
              className={toolBtn}
            >
              <MessageSquareText size={15} /> Giv feedback
            </button>
            <Link href="/" className={cx(toolBtn, "text-ink-400")}>
              <ChevronLeft size={15} /> Til oversigten
            </Link>
          </div>
        </aside>
        {navOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setNavOpen(false)} aria-hidden />}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-20 flex h-12 items-center gap-2 border-b border-ink-800 bg-ink-950/85 px-2 backdrop-blur sm:gap-3 sm:px-4">
            <button
              className="focus-ring relative flex h-10 items-center gap-1.5 rounded-[4px] px-2 text-ink-200 hover:bg-ink-800 lg:hidden"
              onClick={() => setNavOpen(true)}
              aria-label="Åbn menu"
              aria-expanded={navOpen}
            >
              <Menu size={20} />
              {totalNew > 0 && <span aria-hidden className="absolute top-1.5 left-6 h-2.5 w-2.5 rounded-full border-2 border-ink-950 bg-signal-500" />}
            </button>
            {/* Where am I – phones show only the section name. */}
            <div className="min-w-0 truncate text-[13px] font-medium text-ink-100 sm:hidden">{current ? sectionLabel(current) : data.meta.title}</div>
            <div className="hidden min-w-0 items-center gap-2 font-mono text-[11px] tracking-wider text-ink-400 sm:flex">
              <FileSearch size={13} className="shrink-0" /> <span className="truncate">{data.meta.journal}</span>
              <span className="text-ink-400">/</span>
              <span className="truncate text-ink-200">{current && sectionLabel(current)}</span>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 text-xs sm:gap-4">
              <span className="hidden items-center gap-1.5 text-ink-400 md:flex" title="Materiale, du har åbnet, ud af sagens samlede materiale">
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
                title={clockPaused ? "Timeren er sat på pause – ingen aktivitet" : "Spilletid"}
                aria-label={clockPaused ? `Spilletid ${formatClock(progress.playSeconds)} – timeren er sat på pause, ingen aktivitet` : undefined}
                className={cx("flex items-center gap-1.5 font-mono tabular transition-colors", clockPaused ? "text-ink-500" : "text-ink-300")}
              >
                <Clock size={13} className={progress.status === "active" && !clockPaused ? "text-signal-400" : ""} />
                {formatClock(progress.playSeconds)}
              </span>
              <span className="hidden sm:inline-flex">
                {progress.status === "closed" ? <Badge tone="green">Afsluttet</Badge> : <Badge tone="red">Aktiv</Badge>}
              </span>
            </div>
          </header>
          <main
            key={pathname}
            className={cx(
              "w-full flex-1 animate-fade-in",
              onMap ? "min-h-0" : "mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8",
              // Room for the bottom bar on phones and tablets.
              !onMap && "max-lg:pb-24",
              // The practice case's floating coach covers the bottom of the page on phones.
              data.meta.tutorial && !onMap && "max-md:pb-80",
            )}
          >
            {children}
          </main>
        </div>
      </div>

      {/* Phones and tablets: the most used actions within reach of the thumb. Hidden on the
          full-screen map, which has its own controls; the top-bar menu still works there. */}
      {!onMap && (
        <nav
          aria-label="Genveje"
          data-testid="mobile-bar"
          className="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t border-ink-800 bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        >
          <Link
            href={base}
            aria-current={route === base ? "page" : undefined}
            className={cx("focus-ring flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px]", route === base ? "text-signal-300" : "text-ink-300")}
          >
            <FolderOpen size={19} /> Overblik
          </Link>
          <button onClick={openNotebook} className="focus-ring flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] text-ink-300">
            <NotebookPen size={19} /> Noter
          </button>
          {canHint && (
            <button onClick={openHint} data-testid="hint-button-mobile" className="focus-ring flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] text-ink-300">
              <Lightbulb size={19} /> Hint
            </button>
          )}
          <button
            onClick={() => setNavOpen(true)}
            aria-expanded={navOpen}
            aria-label={totalNew > 0 ? `Alle afsnit – ${newLabel(totalNew)}` : "Alle afsnit"}
            className="focus-ring relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] text-ink-300"
          >
            <span className="relative">
              <Ellipsis size={19} />
              {totalNew > 0 && (
                <span aria-hidden className="absolute -top-1.5 -right-3 rounded-full bg-signal-600 px-1 text-[9px] leading-[14px] font-semibold text-white tabular">
                  {totalNew}
                </span>
              )}
            </span>
            Afsnit
          </button>
        </nav>
      )}

      {openItemId && <ItemViewer key={openItemId} caseId={caseId} itemId={openItemId} onClose={closeItem} />}
      <TeamReportSync caseId={caseId} />
      {data.meta.tutorial && <TutorialCoach caseId={caseId} />}
      {introOpen && <IntroDialog task={data.overview.task} onClose={() => setIntroOpen(false)} />}
      {hintOpen && <HintDialog caseId={caseId} onClose={() => setHintOpen(false)} />}
      {feedbackOpen && <FeedbackDialog caseId={caseId} onClose={() => setFeedbackOpen(false)} />}
      {notebookOpen && <Notebook caseId={caseId} onClose={() => setNotebookOpen(false)} onOpenItem={(id) => { setNotebookOpen(false); setOpenItemId(id); }} />}
    </CaseUIContext.Provider>
  );
}
