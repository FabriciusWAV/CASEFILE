"use client";

import { useActiveCase } from "@/lib/game/useActiveCase";
import { InvestigationBoard } from "@/components/board/InvestigationBoard";
import { PageHeader } from "@/components/ui/primitives";

export default function BoardPage() {
  const { data, progress, setBoard, ui } = useActiveCase();
  return (
    <>
      <PageHeader
        eyebrow="09 · Efterforskningstavle"
        title="Efterforskningstavle"
        description="Byg din teori visuelt. Træk kort rundt, forbind dem med snor, giv forbindelserne navne, og skriv noter og teorier. Tavlen gemmes automatisk."
      />
      <InvestigationBoard data={data} board={progress.board} discovered={progress.discovered} onChange={setBoard} onOpenItem={ui.openItem} />
    </>
  );
}
