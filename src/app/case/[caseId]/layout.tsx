import { CASES } from "@/data/cases";
import { CaseLayoutClient } from "@/components/case/CaseLayoutClient";

export function generateStaticParams() {
  return CASES.map((c) => ({ caseId: c.meta.id }));
}

export default function CaseLayout({ children }: { children: React.ReactNode }) {
  return <CaseLayoutClient>{children}</CaseLayoutClient>;
}
