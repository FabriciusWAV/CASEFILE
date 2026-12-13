"use client";

import { useParams } from "next/navigation";
import { CaseShell } from "./CaseShell";

export function CaseLayoutClient({ children }: { children: React.ReactNode }) {
  const { caseId } = useParams<{ caseId: string }>();
  return <CaseShell caseId={caseId}>{children}</CaseShell>;
}
