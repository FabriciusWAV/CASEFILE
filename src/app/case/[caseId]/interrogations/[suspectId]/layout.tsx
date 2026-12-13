import { getCase } from "@/data/cases";

export async function generateStaticParams({ params }: { params: { caseId: string } }) {
  return (getCase(params.caseId)?.suspects ?? []).map((s) => ({ suspectId: s.id }));
}

export default function SuspectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
