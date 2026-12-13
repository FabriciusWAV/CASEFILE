"use client";

import { useCaseUI } from "@/components/case/CaseContext";
import { useCase } from "./store";

/** Case data + progress for pages rendered inside the case layout. */
export function useActiveCase() {
  const ui = useCaseUI();
  const c = useCase(ui.caseId);
  if (!c.data) throw new Error(`Unknown case ${ui.caseId}`);
  return { ...c, data: c.data, ui };
}
