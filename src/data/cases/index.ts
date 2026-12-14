import type { CaseData } from "@/types/case";
import { case001 } from "./case-001";
import { case002 } from "./case-002";

/** Registry of all playable cases. Add new cases here. */
export const CASES: CaseData[] = [case001, case002];

export function getCase(id: string): CaseData | undefined {
  return CASES.find((c) => c.meta.id === id);
}
