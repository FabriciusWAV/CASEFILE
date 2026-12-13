"use client";

import { useCallback, useMemo, useRef } from "react";
import type { BoardEdge, BoardNode, BoardState } from "@/types/progress";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { useRoom } from "./RoomProvider";

/**
 * Board state source: the player's own saved board when investigating solo,
 * the room's shared cards and strings when in a shared investigation.
 * Writes are diffed into per-card records so concurrent edits merge.
 */
export function useSharedBoard() {
  const { progress, setBoard, logActivity } = useActiveCase();
  const room = useRoom();
  const viewport = useRef(progress.board.viewport);

  const nodes = room.list<BoardNode>("boardNode");
  const edges = room.list<BoardEdge>("boardEdge");

  const sharedBoard = useMemo<BoardState>(
    () => ({ nodes: nodes.map((r) => r.data), edges: edges.map((r) => r.data), viewport: viewport.current }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.records],
  );

  const writeShared = useCallback(
    (next: BoardState, activity?: string) => {
      viewport.current = next.viewport;
      const diff = <T extends { id: string }>(c: "boardNode" | "boardEdge", before: T[], after: T[]) => {
        const old = new Map(before.map((x) => [x.id, JSON.stringify(x)]));
        for (const x of after) if (old.get(x.id) !== JSON.stringify(x)) room.upsert(c, x.id, x);
        const keep = new Set(after.map((x) => x.id));
        for (const x of before) if (!keep.has(x.id)) room.remove(c, x.id);
      };
      diff("boardNode", sharedBoard.nodes, next.nodes);
      diff("boardEdge", sharedBoard.edges, next.edges);
      if (activity) logActivity({ type: "board", text: activity });
    },
    [room, sharedBoard, logActivity],
  );

  /** Copies the player's own board into an empty shared room. */
  const shareOwnBoard = useCallback(() => {
    writeShared({ ...progress.board }, "Tavle: delte egen tavle med holdet");
  }, [writeShared, progress.board]);

  if (!room.shared) return { board: progress.board, setBoard, shared: false as const, shareOwnBoard: undefined, ownCount: 0 };
  return {
    board: sharedBoard,
    setBoard: writeShared,
    shared: true as const,
    shareOwnBoard: sharedBoard.nodes.length === 0 && progress.board.nodes.length > 0 ? shareOwnBoard : undefined,
    ownCount: progress.board.nodes.length,
  };
}
