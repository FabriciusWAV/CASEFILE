"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Fingerprint, Gavel, LayoutGrid, MapPinned, Search, X,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";

export const INTRO_KEY = "casefile.intro.v1";

export function introSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return true;
  }
}

const STEPS = [
  {
    icon: Search,
    title: "Din opgave",
    lead: "{task}",
    points: ["Find ud af, hvem der gjorde det, hvorfor og hvordan.", "Bevis det med sagens materiale i en slutrapport."],
  },
  {
    icon: Fingerprint,
    title: "Find sporene",
    lead: "Gennemgå sagen afsnit for afsnit.",
    points: [
      "Åbn beviser og dokumenter. Et rødt tal i menuen betyder nyt materiale.",
      "Afhør de mistænkte. Nye spørgsmål dukker op, når du finder noget.",
      "Markér det vigtige som relevant, og skriv i notesbogen.",
    ],
  },
  {
    icon: MapPinned,
    title: "Saml billedet",
    lead: "Brug værktøjerne til at se, hvad der ikke passer sammen.",
    points: [
      "Tidslinjen: alt, hvad der skete, i rækkefølge.",
      "Kortet: hvor folk siger, de var – og hvad beviserne viser.",
      "Tavlen: forbind personer og beviser til din teori.",
    ],
  },
  {
    icon: Gavel,
    title: "Aflever rapporten",
    lead: "Slutrapporten kan kun afleveres én gang. Derefter får du sandheden og dine point.",
    points: [
      "Sagsoverblikket viser altid dit næste skridt.",
      "Sidder du fast? Tryk Hint. Et puf er gratis, et konkret hint koster 2 point.",
      "Spil sammen med andre via »Inviter kolleger« i menuen.",
    ],
  },
] as const;

/** Short how-to-play guide, shown the first time a case is opened and reopenable from the sidebar. */
export function IntroDialog({ onClose, task }: { onClose: () => void; task: string }) {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  const close = () => {
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* private mode: show again next time */
    }
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setStep((n) => Math.min(STEPS.length - 1, n + 1));
      if (e.key === "ArrowLeft") setStep((n) => Math.max(0, n - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Icon = s.icon;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/75 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sådan efterforsker du"
        data-testid="intro-dialog"
        className="w-full max-w-lg rounded-md border border-ink-700 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-1.5">
          <h2 className="font-mono text-[11px] tracking-[0.18em] text-ink-400 uppercase">Sådan efterforsker du</h2>
          <button onClick={close} aria-label="Luk" className="focus-ring -mr-2 grid h-10 w-10 place-items-center rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        <div className="min-h-[264px] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-signal-700/60 bg-signal-700/15 text-signal-300">
              <Icon size={18} />
            </span>
            <div>
              <div className="font-mono text-[10px] tracking-widest text-ink-400">
                TRIN {step + 1} AF {STEPS.length}
              </div>
              <div className="text-lg font-semibold text-ink-50" data-testid="intro-title">{s.title}</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-200">{s.lead === "{task}" ? task : s.lead}</p>
          <ul className="mt-3 space-y-2 text-sm leading-snug text-ink-300">
            {s.points.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink-800 px-5 py-3">
          <div className="flex gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-4 bg-signal-400" : "w-1.5 bg-ink-700"}`} />
            ))}
          </div>
          <div className="flex gap-2">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                <ChevronLeft size={15} /> Tilbage
              </Button>
            ) : (
              <Button variant="ghost" onClick={close}>
                Spring over
              </Button>
            )}
            {last ? (
              <Button variant="primary" onClick={close} data-testid="intro-done">
                <LayoutGrid size={15} /> Gå til sagen
              </Button>
            ) : (
              <Button variant="primary" onClick={() => setStep(step + 1)} data-testid="intro-next">
                Næste <ChevronRight size={15} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
