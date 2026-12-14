"use client";

import { useEffect } from "react";
import { Lightbulb, X } from "lucide-react";
import { useCase } from "@/lib/game/store";
import { HINT_COST, HINT_MAX_PENALTY, hintPenalty, hintStep, nextHint, revealedLevel } from "@/lib/game/hints";
import { Button } from "@/components/ui/primitives";

/** Offers the next step of the case: a free nudge, then a concrete hint that costs points. */
export function HintDialog({ caseId, onClose }: { caseId: string; onClose: () => void }) {
  const { data, progress, flags, revealHint } = useCase(caseId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!data) return null;
  const hint = nextHint(data, flags);
  const level = hint ? revealedLevel(progress, hint.id) : 0;
  const penalty = hintPenalty(progress, data);
  const free = Boolean(data.meta.tutorial);
  const closed = Boolean(progress.report);
  const capped = penalty.points >= HINT_MAX_PENALTY;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hint"
        data-testid="hint-dialog"
        className="w-full max-w-md rounded-md border border-ink-700 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 py-1.5 pr-3 pl-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-50">
            <Lightbulb size={16} className="text-signal-400" /> Hint
          </h2>
          <button onClick={onClose} aria-label="Luk" className="focus-ring grid h-10 w-10 place-items-center rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm">
          {closed ? (
            <p className="text-ink-300">Rapporten er afleveret. Hints er ikke længere tilgængelige for denne sag.</p>
          ) : !hint ? (
            <p className="text-ink-300">Der er ingen hints lige nu. Gennemgå nyt materiale, eller se om der er nye spørgsmål i afhøringerne.</p>
          ) : (
            <>
              <div>
                <div className="font-mono text-[10px] tracking-widest text-ink-400">
                  TRIN {hintStep(data, hint)} AF {data.hints.length}
                </div>
                <div className="mt-0.5 font-semibold text-ink-50" data-testid="hint-title">{hint.title}</div>
                {level === 0 && <p className="mt-1 text-[13px] text-ink-400">Start med et lille puf i den rigtige retning. Det koster ikke noget.</p>}
              </div>

              {level >= 1 ? (
                <p className="rounded-[4px] border border-ink-700 bg-ink-850 p-3 leading-relaxed text-ink-200" data-testid="hint-nudge">
                  {hint.nudge}
                </p>
              ) : (
                <Button variant="primary" className="w-full justify-center" onClick={() => revealHint(hint.id, 1)}>
                  Vis et puf (gratis)
                </Button>
              )}

              {level >= 2 ? (
                <p className="rounded-[4px] border border-signal-700/60 bg-signal-700/15 p-3 leading-relaxed text-ink-100" data-testid="hint-concrete">
                  {hint.concrete}
                </p>
              ) : (
                level >= 1 && (
                  <Button variant="ghost" className="w-full justify-center border-ink-700" onClick={() => revealHint(hint.id, 2)}>
                    {capped || free ? "Vis konkret hint" : `Vis konkret hint (−${HINT_COST} point)`}
                  </Button>
                )
              )}
            </>
          )}

          <p className="border-t border-ink-800 pt-3 text-xs text-ink-400">
            {free ? (
              "I øvelsessagen er alle hints gratis. I de rigtige sager koster et konkret hint point."
            ) : (
              <>Et puf er gratis. Et konkret hint koster {HINT_COST} point i slutrapporten, højst {HINT_MAX_PENALTY} i alt.</>
            )}
            {!free && penalty.used > 0 && (
              <>
                {" "}Du har brugt {penalty.used} {penalty.used === 1 ? "konkret hint" : "konkrete hints"} (−{penalty.points} point).
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
