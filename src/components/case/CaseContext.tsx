"use client";

import { createContext, useContext } from "react";

interface CaseUI {
  caseId: string;
  openItem: (itemId: string) => void;
  openNotebook: () => void;
  /** Opens the hint dialog (a no-op once the report is submitted). */
  openHint: () => void;
}

export const CaseUIContext = createContext<CaseUI | null>(null);

export function useCaseUI() {
  const ctx = useContext(CaseUIContext);
  if (!ctx) throw new Error("useCaseUI must be used inside the case layout");
  return ctx;
}
