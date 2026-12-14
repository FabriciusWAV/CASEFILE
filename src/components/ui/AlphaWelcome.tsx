"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FlaskConical, MessageSquarePlus, X } from "lucide-react";
import { FeedbackDialog } from "./FeedbackDialog";

const KEY = "casefile.alpha-welcome.v1";

/** Welcome for the closed alpha: what to test and how to give feedback. Shown on the overview until dismissed. */
export function AlphaWelcome() {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState(false);

  useEffect(() => {
    try {
      // Read after mount: the page is a static export, so localStorage is not available while rendering.
      setOpen(window.localStorage.getItem(KEY) !== "1");
    } catch {
      setOpen(true);
    }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      /* Private mode: it just shows again next time. */
    }
  };

  if (!open) return feedback ? <FeedbackDialog onClose={() => setFeedback(false)} /> : null;

  return (
    <section className="relative mb-8 rounded-md border border-amber-cf/40 bg-amber-cf/[0.06] p-5 pr-12" aria-labelledby="alpha-welcome-title" data-testid="alpha-welcome">
      <button onClick={dismiss} className="focus-ring absolute top-3 right-3 rounded p-1.5 text-ink-400 hover:bg-ink-800 hover:text-ink-100" aria-label="Luk velkomsten">
        <X size={16} />
      </button>
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-amber-cf uppercase">
        <FlaskConical size={14} /> Lukket alpha
      </div>
      <h2 id="alpha-welcome-title" className="text-lg font-semibold text-ink-50">
        Tak, fordi du tester CASEFILE
      </h2>
      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-ink-300">
        Spillet er ikke færdigt, og det er netop derfor, vi har brug for dig. Spil, som du ville gøre, og fortæl os, hvad der er svært, forvirrende eller
        går i stykker.
      </p>
      <ul className="mt-3 grid max-w-4xl gap-x-8 gap-y-1.5 text-sm text-ink-200 md:grid-cols-2">
        <li>
          <span className="text-amber-cf">1.</span> Er du ny, så start med <strong>øvelsessagen</strong> – den tager ca. 15 minutter.
        </li>
        <li>
          <span className="text-amber-cf">2.</span> Spil derefter en rigtig sag helt til slutrapporten.
        </li>
        <li>
          <span className="text-amber-cf">3.</span> Prøv gerne <strong>holdspil</strong> med en ven – tryk »Inviter kolleger« i sagens menu.
        </li>
        <li>
          <span className="text-amber-cf">4.</span> Brug <strong>Giv feedback</strong> når som helst – også midt i en sag.
        </li>
      </ul>
      <p className="mt-3 text-xs text-ink-400">
        Fejl i spillet sendes automatisk til os. Under alphaen kan sager og point ændre sig. Læs mere under{" "}
        <Link href="/om/" className="text-ink-200 underline underline-offset-2">
          Om spillet
        </Link>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setFeedback(true)} className="focus-ring flex items-center gap-1.5 rounded-[4px] border border-amber-cf/50 px-3 py-1.5 text-sm text-amber-cf hover:bg-amber-cf/10">
          <MessageSquarePlus size={14} /> Giv feedback
        </button>
        <button onClick={dismiss} className="focus-ring rounded-[4px] px-3 py-1.5 text-sm text-ink-300 hover:bg-ink-800 hover:text-ink-100">
          Forstået
        </button>
      </div>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </section>
  );
}
