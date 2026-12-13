"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Fingerprint, Gavel, LayoutGrid, Lightbulb, MapPinned, MessagesSquare, Search, X,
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
    body: [
      "Du er efterforsker i en drabssag. Politiet tror, det var et indbrud, der gik galt. Din chef er ikke overbevist.",
      "Gå materialet igennem, find modsigelserne, og aflever til sidst en rapport: hvem gjorde det, hvorfor og hvordan – og hvilke beviser viser det?",
    ],
  },
  {
    icon: Fingerprint,
    title: "Beviser og dokumenter",
    body: [
      "Under Beviser og Dokumenter ligger sagens materiale. Nyt materiale låses op undervejs, når du læser og afhører. Et rødt tal i menuen viser, at der er noget nyt.",
      "Markér det, du finder vigtigt, som relevant, og skriv noter. Notesbogen i menuen følger dig rundt i sagen.",
    ],
  },
  {
    icon: MessagesSquare,
    title: "Afhøringer",
    body: [
      "De mistænkte svarer på dine spørgsmål. Nogle spørgsmål åbner nye spørgsmål eller nyt materiale.",
      "Når du har fundet et bevis, der modsiger en forklaring, dukker der ofte et nyt spørgsmål op, så du kan konfrontere personen med det.",
    ],
  },
  {
    icon: MapPinned,
    title: "Kort, tidslinje og tavle",
    body: [
      "Tidslinjen samler alt, hvad der er sket, i rækkefølge. Efterforskningskortet viser sagens steder, og under fanen Alibi kan du se, hvor de mistænkte siger, de var – og hvad registreringerne viser.",
      "På efterforskningstavlen kan du trække beviser, personer og steder ind og forbinde dem, mens du bygger din teori.",
    ],
  },
  {
    icon: Gavel,
    title: "Slutrapporten",
    body: [
      "Når du er klar, afleverer du slutrapporten. Den kan kun afleveres én gang, og først derefter får du sandheden at vide.",
      "Du får point for den rigtige gerningsperson, motiv og fremgangsmåde, for det afgørende bevis, for de understøttende beviser og for, hvor grundigt du har gået materialet igennem.",
    ],
  },
  {
    icon: Lightbulb,
    title: "Hints og samarbejde",
    body: [
      "Sidder du fast, kan du trykke på Hint i menuen. Et puf er gratis, et konkret hint koster 2 point.",
      "Du kan også invitere kolleger med i sagen via feltet under sagens navn i menuen. I deler fund, kort og tavle.",
    ],
  },
] as const;

/** Short how-to-play guide, shown the first time a case is opened and reopenable from the sidebar. */
export function IntroDialog({ onClose }: { onClose: () => void }) {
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
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3">
          <h2 className="font-mono text-[11px] tracking-[0.18em] text-ink-400 uppercase">Sådan efterforsker du</h2>
          <button onClick={close} aria-label="Luk" className="focus-ring rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        <div className="min-h-[248px] p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-signal-700/60 bg-signal-700/15 text-signal-300">
              <Icon size={18} />
            </span>
            <div>
              <div className="font-mono text-[10px] tracking-widest text-ink-500">
                {step + 1} / {STEPS.length}
              </div>
              <div className="text-lg font-semibold text-ink-50" data-testid="intro-title">{s.title}</div>
            </div>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-300">
            {s.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink-800 px-5 py-3">
          <div className="flex gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === step ? "bg-signal-400" : "bg-ink-700"}`} />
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
