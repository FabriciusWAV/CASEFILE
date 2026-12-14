"use client";

import { Share2, Users } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { useSharedBoard } from "@/lib/collab/useSharedBoard";
import { useRoom } from "@/lib/collab/RoomProvider";
import type { MarkerData } from "@/lib/collab/types";
import { InvestigationBoard, type BoardPlace } from "@/components/board/InvestigationBoard";
import { PeerDots } from "@/components/collab/RoomPanel";
import { Badge, Button, PageHeader } from "@/components/ui/primitives";

export default function BoardPage() {
  const { data, progress, flags, ui } = useActiveCase();
  const room = useRoom();
  const { board, setBoard, shared, shareOwnBoard, ownCount } = useSharedBoard();
  const places: BoardPlace[] = room.list<MarkerData>("marker").map((m) => ({
    id: m.id,
    name: m.data.name,
    subtitle: m.data.address ?? (m.data.origin === "pin" ? "Kortnål" : undefined),
    origin: m.data.origin,
  }));

  return (
    <>
      <PageHeader
        eyebrow="10 · Efterforskningstavle"
        title="Efterforskningstavle"
        description="Saml dine spor ét sted: læg beviser, personer og steder på tavlen, forbind dem med rød snor, og skriv din teori. Tavlen gemmes automatisk."
        actions={
          shared ? (
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="green">
                <Users size={11} /> Delt tavle
              </Badge>
              <span className="text-xs text-ink-400">Alle i rummet ser og ændrer den samme tavle.</span>
              <PeerDots />
              {shareOwnBoard && (
                <Button onClick={shareOwnBoard} className="text-xs">
                  <Share2 size={13} /> Del min tavle ({ownCount} kort)
                </Button>
              )}
            </div>
          ) : undefined
        }
      />
      <InvestigationBoard
        data={data}
        board={board}
        discovered={progress.discovered}
        flags={flags}
        places={places}
        onChange={setBoard}
        onOpenItem={ui.openItem}
      />
    </>
  );
}
