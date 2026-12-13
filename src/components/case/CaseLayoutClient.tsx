"use client";

import { useParams } from "next/navigation";
import { RoomProvider } from "@/lib/collab/RoomProvider";
import { CaseShell } from "./CaseShell";

export function CaseLayoutClient({ children }: { children: React.ReactNode }) {
  const { caseId } = useParams<{ caseId: string }>();
  return (
    <RoomProvider caseId={caseId}>
      <CaseShell caseId={caseId}>{children}</CaseShell>
    </RoomProvider>
  );
}
