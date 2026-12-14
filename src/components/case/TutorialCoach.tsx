"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp, GraduationCap, X } from "lucide-react";
import { useCase } from "@/lib/game/store";
import { cx } from "@/components/ui/primitives";

/**
 * The practice case's guide: a small floating checklist that shows the next thing to try
 * and explains the part of the game it belongs to. Steps tick off by themselves.
 */
type Ctx = { flags: ReadonlySet<string>; visited: ReadonlySet<string>; boardCards: number; closed: boolean };

interface Step {
  title: string;
  body: string;
  /** Section slug to link to ("" = overview). */
  slug: string;
  done: (c: Ctx) => boolean;
}

const STEPS: Step[] = [
  {
    title: "Læs sagsoverblikket",
    body: "Overblikket samler briefingen, nøglefakta og en tjekliste. Du kan altid vende tilbage hertil.",
    slug: "",
    done: (c) => c.visited.has("overview"),
  },
  {
    title: "Åbn E-01 under Beviser",
    body: "Beviser er fotos og spor. Klik på et bevis for at se originalen og teknikernes observationer.",
    slug: "evidence",
    done: (c) => c.flags.has("viewed:e-office"),
  },
  {
    title: "Læs alarmloggen D-02 under Dokumenter",
    body: "Dokumenter er rapporter, lister og udtræk. Alarmloggen viser, hvornår nogen var i bageriet – og åbner nyt materiale.",
    slug: "documents",
    done: (c) => c.flags.has("viewed:d-alarm"),
  },
  {
    title: "Afhør Mads: »Hvor var du lørdag aften?«",
    body: "I afhøringerne vælger du selv spørgsmålene. Nogle svar åbner nye beviser, og nye spørgsmål dukker op undervejs.",
    slug: "interrogations",
    done: (c) => c.flags.has("asked:mads.night"),
  },
  {
    title: "Afhør også Kasper og Lene",
    body: "Spørg dem alle om lørdag aften. En forklaring er kun noget værd, hvis den kan tjekkes.",
    slug: "interrogations",
    done: (c) => c.flags.has("asked:kasper.night") && c.flags.has("asked:lene.night"),
  },
  {
    title: "Se kioskens kamera (E-06) og personalefotoet (E-03)",
    body: "Sammenlign materialet. Læg mærke til, hvad manden ved porten har på.",
    slug: "evidence",
    done: (c) => c.flags.has("viewed:e-kiosk-cam") && c.flags.has("viewed:e-staff-photo"),
  },
  {
    title: "Tjek alibierne på kortet",
    body: "Efterforskningskortet viser stederne på et rigtigt kort. Vælg en person under »Alibi« for at se, hvad de siger, og hvad beviserne viser. Mål afstanden fra Dalum til bageriet.",
    slug: "map",
    done: (c) => c.visited.has("map"),
  },
  {
    title: "Se tidslinjen",
    body: "Tidslinjen samler alt med et tidspunkt. Forklaringer (»påstand«) står for sig – sammenlign dem med det, der er dokumenteret.",
    slug: "timeline",
    done: (c) => c.visited.has("timeline"),
  },
  {
    title: "Læg to kort på tavlen",
    body: "Efterforskningstavlen er dit eget overblik. Træk personer og beviser ind, og forbind dem med tråde.",
    slug: "board",
    done: (c) => c.boardCards >= 2,
  },
  {
    title: "Konfrontér Kasper med kameraet",
    body: "Når du har et bevis, der modsiger en forklaring, får du nye spørgsmål i afhøringen. Konfrontationer står med rødt.",
    slug: "interrogations",
    done: (c) => c.flags.has("kasper_confessed"),
  },
  {
    title: "Aflever slutrapporten",
    body: "Vælg hvem, hvorfor og hvordan, og vælg de beviser, der viser det. Bagefter ser du opklaringen og dine point.",
    slug: "report",
    done: (c) => c.closed,
  },
];

const visitedKey = (caseId: string) => `casefile.tutorial.${caseId}.visited`;
const hiddenKey = (caseId: string) => `casefile.tutorial.${caseId}.hidden`;

function readSet(key: string): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function TutorialCoach({ caseId }: { caseId: string }) {
  const { progress, flags } = useCase(caseId);
  const pathname = usePathname();
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [list, setList] = useState(false);

  useEffect(() => {
    setVisited(readSet(visitedKey(caseId)));
    try {
      setHidden(localStorage.getItem(hiddenKey(caseId)) === "1");
      // Small screens: start folded so the guide does not cover the page.
      if (window.matchMedia("(max-width: 640px)").matches) setOpen(false);
    } catch {
      /* ignore */
    }
  }, [caseId]);

  // Record which sections have been visited.
  useEffect(() => {
    const slug = pathname.split(`/case/${caseId}`)[1]?.split("/").filter(Boolean)[0] ?? "overview";
    setVisited((prev) => {
      if (prev.has(slug)) return prev;
      const next = new Set(prev).add(slug);
      try {
        localStorage.setItem(visitedKey(caseId), JSON.stringify([...next]));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [pathname, caseId]);

  const ctx: Ctx = { flags, visited, boardCards: progress.board.nodes.length, closed: progress.status === "closed" };
  const states = STEPS.map((s) => s.done(ctx));
  const doneCount = states.filter(Boolean).length;
  const current = STEPS.findIndex((_, i) => !states[i]);
  const step = current >= 0 ? STEPS[current] : null;
  const base = `/case/${caseId}`;
  // Phones and tablets have a bottom bar (except on the full-screen map): sit above it.
  const onMap = pathname.replace(/\/$/, "").endsWith("/map");
  const lift = onMap ? "" : "max-lg:bottom-[calc(4rem+env(safe-area-inset-bottom))]";

  const setHide = (v: boolean) => {
    setHidden(v);
    try {
      localStorage.setItem(hiddenKey(caseId), v ? "1" : "0");
    } catch {
      /* ignore */
    }
  };

  if (hidden)
    return (
      <button
        onClick={() => setHide(false)}
        className={cx("focus-ring fixed right-4 bottom-4 z-30 flex min-h-10 items-center gap-2 rounded-full border border-ink-600 bg-ink-850 px-4 py-2 text-xs text-ink-200 shadow-lg hover:bg-ink-800", lift)}
        data-testid="coach-show"
      >
        <GraduationCap size={14} className="text-signal-400" /> Vis guiden
      </button>
    );

  return (
    <aside
      aria-label="Guide til øvelsessagen"
      data-testid="tutorial-coach"
      className={cx("fixed right-3 bottom-3 z-30 w-[min(360px,calc(100vw-1.5rem))] rounded-md border border-ink-600 bg-ink-850/95 shadow-2xl backdrop-blur", lift)}
    >
      <div className="flex items-center gap-2 border-b border-ink-700 py-1 pr-1 pl-3">
        {/* The whole title row folds the guide in and out; folded, it still names the next step. */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="focus-ring flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded text-left"
          aria-label={open ? "Fold guiden sammen" : "Fold guiden ud"}
          aria-expanded={open}
        >
          <GraduationCap size={15} className="shrink-0 text-signal-400" />
          <span className="text-[11px] font-semibold tracking-[0.16em] text-ink-200 uppercase">Guide</span>
          <span className="font-mono text-[11px] text-ink-400 tabular" data-testid="coach-count">
            {doneCount}/{STEPS.length}
          </span>
          {!open && step && <span className="min-w-0 truncate text-[12.5px] text-ink-100">· {step.title}</span>}
          <span className="ml-auto shrink-0 text-ink-300">{open ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</span>
        </button>
        <button onClick={() => setHide(true)} className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded text-ink-300 hover:text-ink-50" aria-label="Skjul guiden">
          <X size={16} />
        </button>
      </div>
      <div className="h-1 bg-ink-800">
        <div className="h-full bg-signal-500 transition-[width] duration-500" style={{ width: `${(doneCount / STEPS.length) * 100}%` }} />
      </div>
      {open && (
        <div className="p-3">
          {step ? (
            <div data-testid="coach-step">
              <div className="font-mono text-[10px] tracking-widest text-signal-400">TRIN {current + 1}</div>
              <div className="mt-0.5 text-sm font-semibold text-ink-50">{step.title}</div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-300">{step.body}</p>
              {!pathname.replace(/\/$/, "").endsWith(step.slug ? `/${step.slug}` : base) && (
                <Link href={step.slug ? `${base}/${step.slug}` : base} className="focus-ring mt-3 inline-flex min-h-10 items-center rounded-[4px] border border-signal-700/60 bg-signal-700/15 px-3 text-[13px] font-medium text-signal-200 hover:bg-signal-700/25">
                  Gå dertil →
                </Link>
              )}
            </div>
          ) : (
            <div data-testid="coach-done">
              <div className="text-sm font-semibold text-ink-50">Godt klaret – du kender nu hele spillet.</div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-300">
                De rigtige sager er større og sværere: Flere personer lyver, og sporene skal findes, før de giver mening. Sidder du fast, kan du trykke på Hint.
              </p>
              <Link href="/" className="focus-ring mt-2 inline-block rounded text-[13px] text-signal-300 underline underline-offset-2 hover:text-signal-200">
                Til sagsoversigten →
              </Link>
            </div>
          )}
          <button onClick={() => setList((l) => !l)} className="focus-ring mt-2 block min-h-9 rounded text-xs text-ink-400 hover:text-ink-200" aria-expanded={list}>
            {list ? "Skjul alle trin" : "Vis alle trin"}
          </button>
          {list && (
            <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1" tabIndex={0} aria-label="Alle trin">
              {STEPS.map((s, i) => (
                <li key={i} className={cx("flex items-start gap-2 text-[12.5px]", states[i] ? "text-ink-400 line-through" : i === current ? "text-ink-50" : "text-ink-300")}>
                  <span className={cx("mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[2px] border", states[i] ? "border-ok bg-ok/20 text-ok" : "border-ink-400")}>
                    {states[i] && <Check size={10} />}
                  </span>
                  {s.title}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </aside>
  );
}
