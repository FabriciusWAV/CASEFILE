"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Panel, cx } from "@/components/ui/primitives";
import { sendPlayEvents, telemetryEnabled } from "@/lib/cloud/telemetry";

const KEY = "casefile.difficulty";

export const DIFFICULTY_LABELS = ["For nem", "Lidt for nem", "Passende", "Lidt for svær", "For svær"] as const;

/** "Hvor svær var sagen?" – asked once per submitted report and sent with the anonymous play statistics. */
export function DifficultyQuestion({ caseId, submittedAt }: { caseId: string; submittedAt: string }) {
  const id = `${caseId}|${submittedAt}`;
  const [answer, setAnswer] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}")[id];
      if (typeof saved === "number") setAnswer(saved);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, [id]);

  if (!ready || !telemetryEnabled()) return null;

  const choose = (rating: number) => {
    if (answer !== null) return;
    setAnswer(rating);
    try {
      const all = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: rating }));
    } catch {
      /* ignore */
    }
    sendPlayEvents([{ kind: "difficulty", caseId, rating }]);
  };

  return (
    <Panel className="mb-6 p-4" data-testid="difficulty-question">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-semibold text-ink-50">Hvor svær var sagen?</div>
          <div className="text-xs text-ink-400" aria-live="polite">
            {answer === null ? "Ét klik hjælper os med at justere sagerne. Svaret er anonymt." : "Tak for dit svar."}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Hvor svær var sagen?">
          {DIFFICULTY_LABELS.map((label, i) => {
            const rating = i + 1;
            const chosen = answer === rating;
            return (
              <button
                key={label}
                type="button"
                disabled={answer !== null}
                aria-pressed={chosen}
                onClick={() => choose(rating)}
                className={cx(
                  "focus-ring inline-flex min-h-10 flex-auto items-center justify-center gap-1 rounded border px-3 text-xs font-medium transition-colors md:flex-none",
                  chosen ? "border-signal-500 bg-signal-600/20 text-ink-50" : "border-ink-600 text-ink-200",
                  answer === null ? "hover:border-ink-400 hover:text-ink-50" : !chosen && "opacity-40",
                )}
              >
                {chosen && <Check size={12} />}
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
