"use client";

import { useParams } from "next/navigation";
import { CaseShell } from "@/components/case/CaseShell";

export default function CaseLayout({ children }: { children: React.ReactNode }) {
  const { caseId } = useParams<{ caseId: string }>();
  return <CaseShell caseId={caseId}>{children}</CaseShell>;
}
