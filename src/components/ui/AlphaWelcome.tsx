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
    <section className="relative mb-6 rounded-md border border-amber-cf/40 bg-amber-cf/[0.06] p-4 pr-12 md:mb-8 md:p-5 md:pr-12" aria-labelledby="alpha-welcome-title" data-testid="alpha-welcome">
      <button
        onClick={dismiss}
        className="focus-ring absolute top-2 right-2 grid h-10 w-10 place-items-center rounded text-ink-400 hover:bg-ink-800 hover:text-ink-100"
        aria-label="Luk velkomsten"
      >
        <X size={16} />
      </button>
      <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-amber-cf uppercase">
        <FlaskConical size={14} /> Lukket alpha
      </div>
      <h2 id="alpha-welcome-title" className="text-base font-semibold text-ink-50 md:text-lg">
        Tak, fordi du tester CASEFILE
      </h2>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-300">
        Spillet er ikke færdigt. Spil, som du plejer, og sig til, når noget er svært, forvirrende eller går i stykker – knappen <strong className="text-ink-100">Giv feedback</strong> findes
        både her, nederst på siden og inde i hver sag.
      </p>
      <p className="mt-2 text-xs text-ink-400">
        Fejl sendes automatisk til os. Sager og point kan ændre sig undervejs.{" "}
        <Link href="/om/" className="text-ink-200 underline underline-offset-2">
          Om spillet
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => setFeedback(true)}
          className="focus-ring flex min-h-10 items-center gap-1.5 rounded-[4px] border border-amber-cf/50 px-3 py-1.5 text-sm text-amber-cf hover:bg-amber-cf/10"
        >
          <MessageSquarePlus size={14} /> Giv feedback
        </button>
        <button onClick={dismiss} className="focus-ring min-h-10 rounded-[4px] px-3 py-1.5 text-sm text-ink-300 hover:bg-ink-800 hover:text-ink-100">
          Forstået
        </button>
      </div>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </section>
  );
}
