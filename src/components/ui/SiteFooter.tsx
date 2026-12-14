"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";
import { FeedbackDialog } from "./FeedbackDialog";

const linkCls = "focus-ring inline-flex min-h-10 items-center rounded px-1 hover:text-ink-100 sm:min-h-0";

/** Footer for the dashboard and account pages: feedback first, then about, sources, privacy and terms. */
export function SiteFooter() {
  const [feedback, setFeedback] = useState(false);
  return (
    <footer className="border-t border-ink-800">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-5 text-xs text-ink-400 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setFeedback(true)}
            className="focus-ring inline-flex min-h-10 items-center gap-1.5 rounded-[4px] border border-ink-600 px-3 text-[13px] text-ink-200 hover:border-ink-400 hover:text-ink-50"
            data-testid="footer-feedback"
          >
            <MessageSquarePlus size={14} /> Giv feedback
          </button>
          <span>Alle personer, virksomheder og hændelser er fiktive.</span>
        </div>
        <nav aria-label="Om spillet" className="-mx-1 flex flex-wrap gap-x-3">
          <Link href="/om/" className={linkCls}>Om CASEFILE</Link>
          <Link href="/om/#kilder" className={linkCls}>Kilder</Link>
          <Link href="/om/#privatliv" className={linkCls}>Privatliv</Link>
          <Link href="/om/#vilkaar" className={linkCls}>Vilkår</Link>
        </nav>
      </div>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </footer>
  );
}
