"use client";

import { ItemArchive } from "@/components/case/ItemArchive";
import { PageHeader } from "@/components/ui/primitives";

export default function DocumentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="06 · Dokumenter"
        title="Rapporter og registerudtræk"
        description="Politirapporter, obduktion, kriminalteknik, IT-forensik og eksterne registre. Tryk på en linje for at åbne dokumentet. Linjer med »Ny« har du ikke åbnet endnu."
      />
      <ItemArchive kind="document" />
    </>
  );
}
