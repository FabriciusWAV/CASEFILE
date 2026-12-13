"use client";

import { ItemArchive } from "@/components/case/ItemArchive";
import { PageHeader } from "@/components/ui/primitives";

export default function EvidencePage() {
  return (
    <>
      <PageHeader
        eyebrow="05 · Beviser"
        title="Bevisarkiv"
        description="Fotos, tekniske spor, teledata, overvågning og vidneudsagn. Åbn et bevis for den fulde visning, markér det som relevant og tilføj dine egne noter."
      />
      <ItemArchive kind="evidence" />
    </>
  );
}
