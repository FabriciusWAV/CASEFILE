import type { CaseData } from "@/types/case";
import { case000 } from "./case-000";
import { case001 } from "./case-001";
import { case002 } from "./case-002";
import { case003 } from "./case-003";

/** Registry of all playable cases. Add new cases here. */
export const CASES: CaseData[] = [case000, case001, case002, case003];

/** The real cases (everything but the practice case). */
export const REAL_CASES: CaseData[] = CASES.filter((c) => !c.meta.tutorial);

export function getCase(id: string): CaseData | undefined {
  return CASES.find((c) => c.meta.id === id);
}
