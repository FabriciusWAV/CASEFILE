"use client";

import { useState } from "react";
import Link from "next/link";
import { FeedbackDialog } from "./FeedbackDialog";

/** Footer for the dashboard and account pages: about, sources, privacy, feedback. */
export function SiteFooter() {
  const [feedback, setFeedback] = useState(false);
  return (
    <footer className="border-t border-ink-800">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-ink-400 md:px-8">
        <span>Alle personer, virksomheder og hændelser er fiktive.</span>
        <nav aria-label="Om spillet" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/om/" className="hover:text-ink-100">Om CASEFILE</Link>
          <Link href="/om/#kilder" className="hover:text-ink-100">Kilder</Link>
          <Link href="/om/#privatliv" className="hover:text-ink-100">Privatliv</Link>
          <Link href="/om/#vilkaar" className="hover:text-ink-100">Vilkår</Link>
          <button onClick={() => setFeedback(true)} className="focus-ring rounded hover:text-ink-100" data-testid="footer-feedback">
            Giv feedback
          </button>
        </nav>
      </div>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </footer>
  );
}
