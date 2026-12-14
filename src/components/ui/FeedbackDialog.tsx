"use client";

import { useEffect, useState } from "react";
import { MessageSquareText, Star, X } from "lucide-react";
import { Button, cx } from "@/components/ui/primitives";
import { feedbackAvailable, sendFeedback, type FeedbackKind } from "@/lib/cloud/feedback";

const KINDS: { id: FeedbackKind; label: string }[] = [
  { id: "fejl", label: "Fejl" },
  { id: "forslag", label: "Forslag" },
  { id: "svaerhed", label: "Sværhedsgrad" },
  { id: "andet", label: "Andet" },
];

/** Alpha feedback form. Sends to Supabase; works without an account. */
export function FeedbackDialog({ caseId, onClose }: { caseId?: string; onClose: () => void }) {
  const [kind, setKind] = useState<FeedbackKind>("fejl");
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async () => {
    setState("sending");
    try {
      await sendFeedback({ kind, message, rating, caseId, contact });
      setState("sent");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setState("error");
    }
  };

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        data-testid="feedback-dialog"
        className="w-full max-w-md rounded-md border border-ink-700 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3">
          <h2 id="feedback-title" className="flex items-center gap-2 text-sm font-semibold text-ink-50">
            <MessageSquareText size={16} className="text-signal-400" /> Giv feedback
          </h2>
          <button onClick={onClose} aria-label="Luk" className="focus-ring rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        {state === "sent" ? (
          <div className="space-y-4 p-5 text-sm">
            <p className="text-ink-200" data-testid="feedback-sent">Tak! Din feedback er sendt.</p>
            <Button variant="primary" onClick={onClose}>Luk</Button>
          </div>
        ) : !feedbackAvailable ? (
          <p className="p-5 text-sm text-ink-300">Feedback kræver, at spillet er forbundet til skyen (Supabase). Det er det ikke i denne udgave.</p>
        ) : (
          <div className="space-y-4 p-5 text-sm">
            <fieldset>
              <legend className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Hvad drejer det sig om?</legend>
              <div className="flex flex-wrap gap-1.5">
                {KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={kind === k.id}
                    onClick={() => setKind(k.id)}
                    className={cx(
                      "focus-ring rounded-[4px] border px-3 py-1.5 text-[13px]",
                      kind === k.id ? "border-signal-600 bg-signal-700/20 text-ink-50" : "border-ink-700 text-ink-300 hover:border-ink-500",
                    )}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Hvordan er spillet indtil nu? (valgfrit)</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} af 5`}
                    aria-pressed={rating === n}
                    onClick={() => setRating(rating === n ? null : n)}
                    className="focus-ring rounded p-1"
                  >
                    <Star size={20} className={rating && n <= rating ? "fill-amber-cf text-amber-cf" : "text-ink-400"} />
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Beskrivelse</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={4000}
                data-testid="feedback-message"
                placeholder={kind === "fejl" ? "Hvad skete der, og hvad forventede du? Hvilken side var du på?" : "Skriv her …"}
                className="focus-ring w-full rounded border border-ink-600 bg-ink-950 px-3 py-2 text-ink-100 placeholder:text-ink-400"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">E-mail, hvis vi må svare dig (valgfrit)</span>
              <input
                type="email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={200}
                className="focus-ring w-full rounded border border-ink-600 bg-ink-950 px-3 py-2 text-ink-100"
              />
            </label>

            <p className="text-xs text-ink-400">
              Sammen med beskeden sendes siden, du er på, sagen og din browsertype – ellers intet. Skriv ikke løsningen, hvis du deler skærm med andre.
            </p>
            {state === "error" && <p className="text-xs text-signal-300">Kunne ikke sende: {error}</p>}
            <Button variant="primary" className="w-full" disabled={message.trim().length < 3 || state === "sending"} onClick={submit} data-testid="feedback-submit">
              {state === "sending" ? "Sender …" : "Send feedback"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
