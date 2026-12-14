"use client";

import { ItemArchive } from "@/components/case/ItemArchive";
import { PageHeader } from "@/components/ui/primitives";

export default function EvidencePage() {
  return (
    <>
      <PageHeader
        eyebrow="05 · Beviser"
        title="Bevisarkiv"
        description="Fotos, spor, teledata, overvågning og vidneudsagn. Tryk på et bevis for at åbne det. Røde kort med »Ny« har du ikke set endnu."
      />
      <ItemArchive kind="evidence" />
    </>
  );
}
