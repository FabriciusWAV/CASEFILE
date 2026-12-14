"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reportError } from "@/lib/cloud/errors";

/** Shown when a page crashes. The error is logged, and the player can try again or go back. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => reportError(error, "react-error-boundary"), [error]);
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-signal-300 uppercase">Fejl i systemet</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink-50">Siden kunne ikke vises</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-300">
          Der skete en fejl. Den er sendt til os automatisk. Din fremdrift er gemt – prøv igen, eller gå tilbage til oversigten.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={reset} className="focus-ring min-h-11 rounded-[4px] bg-signal-600 px-4 py-2 text-sm font-medium text-white hover:bg-signal-500">
            Prøv igen
          </button>
          <Link href="/" className="focus-ring inline-flex min-h-11 items-center justify-center rounded-[4px] border border-ink-600 px-4 py-2 text-sm text-ink-100 hover:bg-ink-800">
            Til oversigten
          </Link>
        </div>
      </div>
    </main>
  );
}
