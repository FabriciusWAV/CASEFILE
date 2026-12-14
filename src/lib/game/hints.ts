import type { CaseData, CaseHint } from "@/types/case";
import type { CaseProgress } from "@/types/progress";
import { isMet } from "./conditions";

/** Points deducted per concrete (level 2) hint, and the most hints can cost in total. */
export const HINT_COST = 2;
export const HINT_MAX_PENALTY = 10;

export type HintLevel = 1 | 2;

export const hintKey = (hintId: string, level: HintLevel) => `${hintId}:${level}`;

/** The first hint that is relevant now and not yet solved. */
export function nextHint(data: CaseData, flags: ReadonlySet<string>): CaseHint | undefined {
  return data.hints.find((h) => (!h.when || isMet(h.when, flags)) && !(h.done && isMet(h.done, flags)));
}

/** 1-based position of a hint among all hints (for "Trin 3 af 9"). */
export function hintStep(data: CaseData, hint: CaseHint): number {
  return data.hints.indexOf(hint) + 1;
}

export function revealedLevel(progress: CaseProgress, hintId: string): 0 | HintLevel {
  const used = progress.hints ?? [];
  if (used.includes(hintKey(hintId, 2))) return 2;
  if (used.includes(hintKey(hintId, 1))) return 1;
  return 0;
}

/** Concrete hints cost points – except in the practice case, where every hint is free. */
export function hintPenalty(progress: CaseProgress, data?: CaseData): { used: number; points: number } {
  const used = (progress.hints ?? []).filter((k) => k.endsWith(":2")).length;
  if (data?.meta.tutorial) return { used, points: 0 };
  return { used, points: Math.min(HINT_MAX_PENALTY, used * HINT_COST) };
}
