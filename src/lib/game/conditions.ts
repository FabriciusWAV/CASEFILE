import type { Condition } from "@/types/case";

export function isMet(cond: Condition, flags: ReadonlySet<string>): boolean {
  if (cond.requires && !cond.requires.every((f) => flags.has(f))) return false;
  if (cond.requiresAny && cond.requiresAny.length > 0 && !cond.requiresAny.some((f) => flags.has(f))) return false;
  return true;
}

export const viewedFlag = (itemId: string) => `viewed:${itemId}`;
export const askedFlag = (questionId: string) => `asked:${questionId}`;
