"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Cable, CalendarClock, FileText, Hourglass, Lightbulb, Link2, MapPin, Maximize2, Minus, Pencil, Plus, StickyNote, Trash2, Users, X, ZoomIn,
} from "lucide-react";
import { MARKER_COLORS } from "@/components/map/markerStyle";
import { isMet } from "@/lib/game/conditions";
import { visibleTimeline } from "@/lib/game/progression";
import { formatEventTime } from "@/lib/format";
import type { BoardEdge, BoardNode, BoardState } from "@/types/progress";
import type { CaseData } from "@/types/case";
import { Scene } from "@/components/visuals/Scene";
import { Portrait } from "@/components/visuals/Portrait";
import { Button, cx } from "@/components/ui/primitives";
import { Comments } from "@/components/collab/Chat";
import { useRoom } from "@/lib/collab/RoomProvider";
import { useComments } from "@/lib/collab/team";

const NODE_W: Record<BoardNode["type"], number> = { item: 176, suspect: 140, victim: 140, note: 190, theory: 240, location: 184, event: 196, period: 200 };

/** Places investigators added on the map (real places or free pins). */
export interface BoardPlace {
  id: string;
  name: string;
  subtitle?: string;
  origin: "osm" | "pin";
}
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.2;

const uid = () => Math.random().toString(36).slice(2, 10);

interface Props {
  data: CaseData;
  board: BoardState;
  discovered: string[];
  flags: ReadonlySet<string>;
  places: BoardPlace[];
  onChange: (b: BoardState, activity?: string) => void;
  onOpenItem: (id: string) => void;
}

type Drag =
  | { kind: "pan"; sx: number; sy: number; vx: number; vy: number }
  | { kind: "node"; id: string; sx: number; sy: number; nx: number; ny: number; moved: boolean; wasSelected: boolean }
  | { kind: "pinch"; d0: number; z0: number; wx: number; wy: number };

export function InvestigationBoard({ data, board: saved, discovered, flags, places, onChange, onOpenItem }: Props) {
  const [board, setBoard] = useState<BoardState>(saved);
  const [selected, setSelected] = useState<{ type: "node" | "edge"; id: string } | null>(null);
  const [linkFrom, setLinkFrom] = useState<string | null>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [palette, setPalette] = useState<"items" | "people" | "places">("items");
  // Phones: the palette is a sheet over the board, opened with "Tilføj kort".
  const [sheetOpen, setSheetOpen] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const boardRef = useRef(board);
  boardRef.current = board;

  // Adopt external changes (other investigators, other tabs) unless the user is mid-drag.
  // The viewport always stays local.
  useEffect(() => {
    if (drag.current) return;
    setBoard((b) => ({ ...saved, viewport: b.viewport }));
  }, [saved]);

  const commit = useCallback(
    (next: BoardState, activity?: string) => {
      setBoard(next);
      onChange(next, activity);
    },
    [onChange],
  );

  const { x: vx, y: vy, zoom } = board.viewport;

  const toWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = viewportRef.current!.getBoundingClientRect();
      const v = boardRef.current.viewport;
      return { x: (clientX - rect.left - v.x) / v.zoom, y: (clientY - rect.top - v.y) / v.zoom };
    },
    [],
  );

  /* ---------------- Zoom ---------------- */
  const zoomAt = useCallback(
    (factor: number, cx?: number, cy?: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = cx ?? rect.width / 2;
      const py = cy ?? rect.height / 2;
      const v = boardRef.current.viewport;
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.zoom * factor));
      const k = z / v.zoom;
      const next = { ...boardRef.current, viewport: { zoom: z, x: px - (px - v.x) * k, y: py - (py - v.y) * k } };
      setBoard(next);
      return next;
    },
    [],
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const next = zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - rect.left, e.clientY - rect.top);
      clearTimeout(t);
      t = setTimeout(() => next && onChange(boardRef.current), 300);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, onChange]);

  /* ---------------- Keyboard ---------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.key === "Escape") {
        setLinkFrom(null);
        setSelected(null);
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        e.preventDefault();
        removeSelected();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ---------------- Pointer ---------------- */
  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    const rect = viewportRef.current!.getBoundingClientRect();
    const v = boardRef.current.viewport;
    const mx = (a.x + b.x) / 2 - rect.left;
    const my = (a.y + b.y) / 2 - rect.top;
    drag.current = { kind: "pinch", d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: v.zoom, wx: (mx - v.x) / v.zoom, wy: (my - v.y) / v.zoom };
  };

  const onBgPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      startPinch();
      return;
    }
    drag.current = { kind: "pan", sx: e.clientX, sy: e.clientY, vx, vy };
    setSelected(null);
    setEditing(null);
  };

  const onNodePointerDown = (e: React.PointerEvent, n: BoardNode) => {
    if (e.button !== 0) return;
    // Never let a card interaction reach the canvas (which would capture the pointer and start panning).
    e.stopPropagation();
    const target = e.target as HTMLElement;
    if (target.closest("textarea, input, button, [data-nodrag]")) return;
    if (linkFrom) {
      if (linkFrom !== n.id) addEdge(linkFrom, n.id);
      setLinkFrom(null);
      return;
    }
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const wasSelected = selected?.type === "node" && selected.id === n.id;
    drag.current = { kind: "node", id: n.id, sx: e.clientX, sy: e.clientY, nx: n.x, ny: n.y, moved: false, wasSelected };
    setSelected({ type: "node", id: n.id });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (linkFrom) setMouse(toWorld(e.clientX, e.clientY));
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const d = drag.current;
    if (!d) return;
    if (d.kind === "pinch") {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      const rect = viewportRef.current!.getBoundingClientRect();
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, d.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / d.d0)));
      const mx = (a.x + b.x) / 2 - rect.left;
      const my = (a.y + b.y) / 2 - rect.top;
      setBoard((bd) => ({ ...bd, viewport: { zoom: z, x: mx - d.wx * z, y: my - d.wy * z } }));
    } else if (d.kind === "pan") {
      setBoard((b) => ({ ...b, viewport: { ...b.viewport, x: d.vx + (e.clientX - d.sx), y: d.vy + (e.clientY - d.sy) } }));
    } else {
      const dx = (e.clientX - d.sx) / zoom;
      const dy = (e.clientY - d.sy) / zoom;
      if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true;
      setBoard((b) => ({ ...b, nodes: b.nodes.map((n) => (n.id === d.id ? { ...n, x: Math.round(d.nx + dx), y: Math.round(d.ny + dy) } : n)) }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const d = drag.current;
    if (d?.kind === "pinch" && pointers.current.size > 0) {
      // One finger lifted: end the pinch, ignore the remaining finger until it lifts too.
      drag.current = null;
      onChange(boardRef.current);
      return;
    }
    drag.current = null;
    if (!d) return;
    if (d.kind === "pan" || d.kind === "pinch" || d.moved) onChange(boardRef.current);
    // A second tap on a selected note/theory/period opens it for writing (no double-tap needed on phones).
    if (d.kind === "node" && !d.moved && d.wasSelected) {
      const n = boardRef.current.nodes.find((x) => x.id === d.id);
      if (n && (n.type === "note" || n.type === "theory" || n.type === "period")) setEditing(n.id);
    }
  };

  /* ---------------- Mutations ---------------- */
  const center = () => {
    const el = viewportRef.current!;
    const rect = el.getBoundingClientRect();
    const w = toWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);
    // Find a free slot in a grid around the viewport centre so new cards don't pile up.
    const slots: { x: number; y: number }[] = [];
    for (let ring = 0; ring < 6; ring++)
      for (let row = -ring; row <= ring; row++)
        for (let col = -ring; col <= ring; col++)
          if (Math.max(Math.abs(row), Math.abs(col)) === ring) slots.push({ x: w.x - 90 + col * 210, y: w.y - 110 + row * 270 });
    const free = slots.find((sl) => !boardRef.current.nodes.some((n) => Math.abs(n.x - sl.x) < 180 && Math.abs(n.y - sl.y) < 220));
    const pos = free ?? slots[0];
    return { x: Math.round(pos.x), y: Math.round(pos.y) };
  };

  const addNode = (n: Omit<BoardNode, "id" | "x" | "y">, label: string) => {
    const node: BoardNode = { id: uid(), ...center(), ...n };
    commit({ ...board, nodes: [...board.nodes, node] }, `Tavle: tilføjede ${label}`);
    setSelected({ type: "node", id: node.id });
    setSheetOpen(false);
    if (n.type === "note" || n.type === "theory" || n.type === "period") setEditing(node.id);
  };

  const addEdge = (from: string, to: string) => {
    if (board.edges.some((e) => (e.from === from && e.to === to) || (e.from === to && e.to === from))) return;
    const edge: BoardEdge = { id: uid(), from, to, label: "" };
    commit({ ...board, edges: [...board.edges, edge] }, "Tavle: ny forbindelse");
    setSelected({ type: "edge", id: edge.id });
  };

  const removeSelected = () => {
    if (!selected) return;
    if (selected.type === "node") {
      commit({ ...board, nodes: board.nodes.filter((n) => n.id !== selected.id), edges: board.edges.filter((e) => e.from !== selected.id && e.to !== selected.id) });
    } else {
      commit({ ...board, edges: board.edges.filter((e) => e.id !== selected.id) });
    }
    setSelected(null);
  };

  const updateNodeText = (id: string, text: string) => commit({ ...board, nodes: board.nodes.map((n) => (n.id === id ? { ...n, text } : n)) });
  const updateEdgeLabel = (id: string, label: string) => commit({ ...board, edges: board.edges.map((e) => (e.id === id ? { ...e, label } : e)) });

  const fitAll = () => {
    const el = viewportRef.current;
    if (!el || board.nodes.length === 0) {
      commit({ ...board, viewport: { x: 0, y: 0, zoom: 1 } });
      return;
    }
    const rect = el.getBoundingClientRect();
    const minX = Math.min(...board.nodes.map((n) => n.x)) - 40;
    const minY = Math.min(...board.nodes.map((n) => n.y)) - 40;
    const maxX = Math.max(...board.nodes.map((n) => n.x + NODE_W[n.type])) + 40;
    const maxY = Math.max(...board.nodes.map((n) => n.y + 220)) + 40;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(rect.width / (maxX - minX), rect.height / (maxY - minY))));
    commit({ ...board, viewport: { zoom: z, x: -minX * z + (rect.width - (maxX - minX) * z) / 2, y: -minY * z + (rect.height - (maxY - minY) * z) / 2 } });
  };

  const clearBoard = () => {
    if (!confirm("Ryd hele tavlen? Alle kort, noter og forbindelser fjernes.")) return;
    commit({ nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } }, "Tavle: ryddet");
  };

  /* ---------------- Geometry ---------------- */
  const pin = (n: BoardNode) => ({ x: n.x + NODE_W[n.type] / 2, y: n.y + 8 });
  const nodeById = (id: string) => board.nodes.find((n) => n.id === id);
  const onBoard = new Set(board.nodes.filter((n) => n.refId).map((n) => `${n.type}:${n.refId}`));

  const availableItems = data.items.filter((i) => discovered.includes(i.id));
  const selectedEdge = selected?.type === "edge" ? board.edges.find((e) => e.id === selected.id) : undefined;
  const selectedNode = selected?.type === "node" ? board.nodes.find((n) => n.id === selected.id) : undefined;
  const editable = (n: BoardNode) => n.type === "note" || n.type === "theory" || n.type === "period";
  const nodeLabel = (n: BoardNode) => {
    if (n.type === "item") {
      const i = data.items.find((x) => x.id === n.refId);
      return i ? `${i.code} ${i.title}` : "Materiale";
    }
    if (n.type === "suspect") return data.suspects.find((x) => x.id === n.refId)?.name ?? "Person";
    if (n.type === "victim") return data.victim.name;
    const t = (n.text ?? n.subtitle ?? "").trim();
    const kind = n.type === "note" ? "Note" : n.type === "theory" ? "Teori" : n.type === "location" ? "Sted" : n.type === "event" ? "Hændelse" : "Kort";
    return t ? `${kind}: ${t.slice(0, 40)}` : kind;
  };

  return (
    <div className="relative flex h-[calc(100dvh-11rem)] min-h-[560px] overflow-hidden rounded-md border border-ink-700">
      {/* Palette: side column on desktop, a sheet over the board on phones */}
      <aside
        className={cx(
          "z-30 w-64 shrink-0 flex-col border-r border-ink-700 bg-ink-900 md:static md:flex md:h-auto md:w-64 md:rounded-none md:border-t-0 md:border-r md:shadow-none",
          sheetOpen ? "absolute inset-x-0 bottom-0 flex h-[75%] w-full rounded-t-md border-t border-r-0 shadow-[0_-12px_30px_rgba(0,0,0,0.6)]" : "hidden",
        )}
        aria-label="Kort du kan tilføje"
      >
        <div className="flex items-center justify-between border-b border-ink-700 py-1 pr-1 pl-3 md:hidden">
          <span className="text-[13px] font-medium text-ink-100">Tryk for at lægge et kort på tavlen</span>
          <button onClick={() => setSheetOpen(false)} aria-label="Luk listen" className="focus-ring grid h-10 w-10 place-items-center rounded text-ink-300">
            <X size={18} />
          </button>
        </div>
        <div className="grid grid-cols-3 border-b border-ink-700">
          {(["items", "people", "places"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPalette(p)}
              aria-pressed={palette === p}
              className={cx("focus-ring flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium pointer-coarse:py-3", palette === p ? "bg-ink-800 text-ink-50 shadow-[inset_0_-2px_0_var(--color-signal-500)]" : "text-ink-400 hover:text-ink-200")}
            >
              {p === "items" ? <FileText size={13} /> : p === "people" ? <Users size={13} /> : <MapPin size={13} />}
              {p === "items" ? "Materiale" : p === "people" ? "Personer" : "Steder"}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {palette === "places" ? (
            <PlacesPalette
              data={data}
              flags={flags}
              places={places}
              onBoard={onBoard}
              onAdd={(n, label) => addNode(n, label)}
            />
          ) : palette === "items" && availableItems.length === 0 ? (
            <p className="px-2 py-3 text-xs leading-relaxed text-ink-400">Intet materiale endnu. Åbn beviser og dokumenter – så kan du lægge dem på tavlen her.</p>
          ) : palette === "items"
            ? availableItems.map((i) => {
                const added = onBoard.has(`item:${i.id}`);
                return (
                  <button
                    key={i.id}
                    disabled={added}
                    onClick={() => addNode({ type: "item", refId: i.id }, `${i.code} ${i.title}`)}
                    className="focus-ring mb-1 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-ink-200 hover:bg-ink-800 disabled:opacity-35 pointer-coarse:min-h-11"
                  >
                    <span className="w-9 shrink-0 font-mono text-[10px] text-signal-400">{i.code}</span>
                    <span className="flex-1 truncate">{i.title}</span>
                    {added ? <span className="text-[10px] text-ink-400">På tavlen</span> : <Plus size={13} className="text-ink-400" />}
                  </button>
                );
              })
            : [{ id: "victim", name: data.victim.name, role: "Offer", type: "victim" as const }, ...data.suspects.map((s) => ({ id: s.id, name: s.name, role: s.role, type: "suspect" as const }))].map((p) => {
                const added = onBoard.has(`${p.type}:${p.id}`);
                return (
                  <button
                    key={p.id}
                    disabled={added}
                    onClick={() => addNode({ type: p.type, refId: p.id }, p.name)}
                    className="focus-ring mb-1 flex w-full items-center gap-2 rounded px-2 py-2 text-left text-xs text-ink-200 hover:bg-ink-800 disabled:opacity-35 pointer-coarse:min-h-11"
                  >
                    <span className="flex-1">
                      <span className="block text-ink-100">{p.name}</span>
                      <span className="text-ink-400">{p.role}</span>
                    </span>
                    {added ? <span className="text-[10px] text-ink-400">På tavlen</span> : <Plus size={13} className="text-ink-400" />}
                  </button>
                );
              })}
        </div>
        <div className="grid grid-cols-3 gap-1.5 border-t border-ink-700 p-2">
          <Button className="flex-col gap-1 px-1 py-2 text-[11px]" onClick={() => addNode({ type: "note", text: "" }, "note")}>
            <StickyNote size={14} className="text-amber-cf" /> Note
          </Button>
          <Button className="flex-col gap-1 px-1 py-2 text-[11px]" onClick={() => addNode({ type: "theory", text: "" }, "teori")}>
            <Lightbulb size={14} className="text-signal-400" /> Teori
          </Button>
          <Button className="flex-col gap-1 px-1 py-2 text-[11px]" onClick={() => addNode({ type: "period", text: "" }, "tidsperiode")}>
            <Hourglass size={14} className="text-sky-300" /> Tidsperiode
          </Button>
        </div>
      </aside>

      {/* Canvas */}
      <div className="relative flex-1">
        <div
          ref={viewportRef}
          className={cx("cork absolute inset-0 touch-none overflow-hidden select-none", linkFrom ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing")}
          onPointerDown={onBgPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${vx}px, ${vy}px) scale(${zoom})` }}>
            {/* Nodes */}
            {board.nodes.map((n) => (
              <NodeCard
                key={n.id}
                n={n}
                data={data}
                selected={selected?.type === "node" && selected.id === n.id}
                linking={linkFrom === n.id}
                linkTarget={!!linkFrom && linkFrom !== n.id}
                editing={editing === n.id}
                onPointerDown={(e) => onNodePointerDown(e, n)}
                onStartLink={() => setLinkFrom(n.id)}
                onOpen={() => n.refId && n.type === "item" && onOpenItem(n.refId)}
                onEdit={() => setEditing(n.id)}
                onText={(t) => updateNodeText(n.id, t)}
                onDoneEdit={() => setEditing(null)}
                onDelete={() => {
                  setSelected({ type: "node", id: n.id });
                  commit({ ...board, nodes: board.nodes.filter((x) => x.id !== n.id), edges: board.edges.filter((e) => e.from !== n.id && e.to !== n.id) });
                }}
              />
            ))}

            {/* Strings: drawn above the cards, like red thread pinned over the material */}
            <svg className="pointer-events-none absolute top-0 left-0 overflow-visible" width="1" height="1">
              <defs>
                <radialGradient id="pin-head" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ff8a8f" />
                  <stop offset="60%" stopColor="#a4232b" />
                </radialGradient>
              </defs>
              {board.edges.map((e) => {
                const a = nodeById(e.from);
                const b = nodeById(e.to);
                if (!a || !b) return null;
                const p1 = pin(a);
                const p2 = pin(b);
                const mx = (p1.x + p2.x) / 2;
                const my = (p1.y + p2.y) / 2 + Math.min(60, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.12);
                const sel = selected?.type === "edge" && selected.id === e.id;
                return (
                  <g key={e.id}>
                    <path d={`M${p1.x} ${p1.y} Q${mx} ${my} ${p2.x} ${p2.y}`} stroke="rgba(0,0,0,0.45)" strokeWidth="4" fill="none" transform="translate(2 3)" />
                    <path d={`M${p1.x} ${p1.y} Q${mx} ${my} ${p2.x} ${p2.y}`} stroke={sel ? "#ff7b82" : "#c8323a"} strokeWidth={sel ? 3.5 : 2.5} fill="none" />
                    <path
                      d={`M${p1.x} ${p1.y} Q${mx} ${my} ${p2.x} ${p2.y}`}
                      stroke="transparent"
                      strokeWidth="16"
                      fill="none"
                      className="pointer-events-auto cursor-pointer"
                      onPointerDown={(ev) => {
                        ev.stopPropagation();
                        setSelected({ type: "edge", id: e.id });
                      }}
                    />
                    {e.label && (
                      <g transform={`translate(${(p1.x + 2 * mx + p2.x) / 4} ${(p1.y + 2 * my + p2.y) / 4})`}>
                        <rect x={-e.label.length * 3.4 - 8} y={-11} width={e.label.length * 6.8 + 16} height={22} rx="2" fill="#f4efe2" stroke="#7d1a20" />
                        <text textAnchor="middle" y="4" fontSize="11.5" fill="#1f1d1a" fontFamily="Inter, sans-serif" fontWeight={600}>
                          {e.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
              {/* Pin heads on top of the strings */}
              {board.nodes
                .filter((n) => board.edges.some((e) => e.from === n.id || e.to === n.id))
                .map((n) => {
                  const p = pin(n);
                  return (
                    <g key={`pin-${n.id}`}>
                      <circle cx={p.x + 1} cy={p.y + 2} r="7" fill="rgba(0,0,0,0.45)" />
                      <circle cx={p.x} cy={p.y} r="7" fill="url(#pin-head)" stroke="rgba(0,0,0,0.4)" />
                    </g>
                  );
                })}
              {linkFrom && mouse && nodeById(linkFrom) && (
                <line x1={pin(nodeById(linkFrom)!).x} y1={pin(nodeById(linkFrom)!).y} x2={mouse.x} y2={mouse.y} stroke="#e0525a" strokeWidth="2" strokeDasharray="6 4" />
              )}
            </svg>
          </div>

          {board.nodes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center p-4">
              <div className="max-w-sm rounded-md border border-ink-700 bg-ink-900/95 p-5 text-left" data-testid="board-empty">
                <Cable className="mb-2 text-signal-400" />
                <div className="text-sm font-medium text-ink-100">Tavlen er tom – sådan kommer du i gang</div>
                <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-300">
                  <li>
                    <b className="text-ink-100">1.</b> <span className="hidden md:inline">Vælg materiale, personer eller steder i listen til venstre.</span>
                    <span className="md:hidden">Tryk på »Tilføj kort« og vælg materiale, personer eller steder.</span>
                  </li>
                  <li>
                    <b className="text-ink-100">2.</b> Vælg et kort, og tryk på <Link2 size={11} className="inline" /> <b className="text-ink-100">Forbind</b>.
                  </li>
                  <li>
                    <b className="text-ink-100">3.</b> Tryk på det kort, det hænger sammen med. Så sættes en rød snor.
                  </li>
                </ol>
                <p className="mt-2 text-[11px] text-ink-400">Skriv dine tanker på noter og teorier. Tavlen gemmes automatisk.</p>
                <Button variant="primary" className="pointer-events-auto mt-3 w-full md:hidden" onClick={() => setSheetOpen(true)}>
                  <Plus size={14} /> Tilføj kort
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-0.5 rounded-md border border-ink-700 bg-ink-900/95 p-1 shadow-lg">
          <ToolBtn label="Zoom ind" onClick={() => { const n = zoomAt(1.2); if (n) onChange(n); }}>
            <Plus size={15} />
          </ToolBtn>
          <span className="w-11 text-center font-mono text-[11px] text-ink-300 tabular" aria-live="polite">{Math.round(zoom * 100)}%</span>
          <ToolBtn label="Zoom ud" onClick={() => { const n = zoomAt(1 / 1.2); if (n) onChange(n); }}>
            <Minus size={15} />
          </ToolBtn>
          <ToolBtn label="Vis alt" onClick={fitAll}>
            <Maximize2 size={14} />
          </ToolBtn>
          <span className="mx-1 h-5 w-px bg-ink-700" />
          <ToolBtn label="Ny note" onClick={() => addNode({ type: "note", text: "" }, "note")}>
            <StickyNote size={14} />
          </ToolBtn>
          <ToolBtn label="Ny teori" onClick={() => addNode({ type: "theory", text: "" }, "teori")}>
            <Lightbulb size={14} />
          </ToolBtn>
          <ToolBtn label="Ryd tavle" onClick={clearBoard} disabled={board.nodes.length === 0}>
            <Trash2 size={14} />
          </ToolBtn>
        </div>

        {linkFrom && (
          <div role="status" className="absolute top-16 left-1/2 z-20 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-md border border-signal-600 bg-signal-700/95 py-1 pr-1 pl-3 text-xs text-white shadow-lg md:top-3">
            <Link2 size={13} className="shrink-0" /> <span>Tryk nu på det kort, snoren skal gå til.</span>
            <button onClick={() => setLinkFrom(null)} className="focus-ring flex min-h-8 shrink-0 items-center gap-1 rounded bg-black/25 px-2 hover:bg-black/40">
              <X size={13} /> Annullér
            </button>
          </div>
        )}

        {selectedEdge && (
          <div className="absolute bottom-3 left-1/2 z-20 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-md border border-ink-600 bg-ink-900/95 p-2 shadow-lg" onPointerDown={(e) => e.stopPropagation()}>
            <Cable size={14} className="text-signal-400" />
            <input
              autoFocus
              value={selectedEdge.label ?? ""}
              key={selectedEdge.id}
              placeholder="Beskriv forbindelsen …"
              maxLength={40}
              onChange={(e) => updateEdgeLabel(selectedEdge.id, e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              aria-label="Tekst på snoren"
              className="focus-ring w-44 min-w-0 rounded border border-ink-600 bg-ink-950 px-2 py-1.5 text-sm text-ink-100 sm:w-56"
            />
            <Button variant="danger" className="shrink-0 px-2 py-1.5 text-xs" onClick={removeSelected}>
              <Trash2 size={13} /> Fjern snor
            </Button>
          </div>
        )}

        {selectedNode && <NodeComments node={selectedNode} label={nodeLabel(selectedNode)} />}

        {/* Actions for the selected card – big, labelled buttons that also work on touch screens */}
        {selectedNode && !linkFrom && editing !== selectedNode.id && (
          <div
            className="absolute bottom-3 left-1/2 z-20 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-md border border-ink-600 bg-ink-900/95 p-1 shadow-lg"
            onPointerDown={(e) => e.stopPropagation()}
            data-testid="node-actions"
          >
            <Button variant="primary" className="min-h-9 px-2.5 text-xs" onClick={() => setLinkFrom(selectedNode.id)}>
              <Link2 size={13} /> Forbind med snor
            </Button>
            {editable(selectedNode) && (
              <Button className="min-h-9 px-2.5 text-xs" onClick={() => setEditing(selectedNode.id)}>
                <Pencil size={13} /> Skriv
              </Button>
            )}
            {selectedNode.type === "item" && selectedNode.refId && (
              <Button className="min-h-9 px-2.5 text-xs" onClick={() => onOpenItem(selectedNode.refId!)}>
                <FileText size={13} /> Åbn
              </Button>
            )}
            <Button className="min-h-9 px-2.5 text-xs" onClick={removeSelected} aria-label="Fjern kortet fra tavlen">
              <Trash2 size={13} /> <span className="hidden sm:inline">Fjern</span>
            </Button>
          </div>
        )}

        {!selected && !linkFrom && board.nodes.length > 0 && (
          <div className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-1.5 rounded bg-black/60 px-2 py-1 text-[11px] text-ink-300 lg:flex">
            <ZoomIn size={12} /> Rul for at zoome · træk i baggrunden for at flytte · vælg et kort for at forbinde det
          </div>
        )}

        {/* Phones: open the palette sheet */}
        {!selected && !linkFrom && !sheetOpen && (
          <div className="absolute right-3 bottom-3 z-20 flex flex-col items-end gap-1.5 md:hidden">
            {board.nodes.length > 0 && <span className="pointer-events-none rounded bg-black/60 px-2 py-0.5 text-[10.5px] text-ink-300">Knib for at zoome</span>}
            <Button variant="primary" className="min-h-11 px-4 text-sm shadow-lg" onClick={() => setSheetOpen(true)}>
              <Plus size={15} /> Tilføj kort
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Team comments on the selected card (shared rooms only). */
function NodeComments({ node, label }: { node: BoardNode; label: string }) {
  const room = useRoom();
  const [open, setOpen] = useState(false);
  const { thread } = useComments({ kind: "node", id: node.id });
  if (!room.shared) return null;
  return (
    <div className="absolute bottom-16 left-3 z-10 w-80 max-w-[calc(100%-1.5rem)] rounded-md border border-ink-600 bg-ink-900/95 shadow-lg" onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="focus-ring flex min-h-10 w-full items-center gap-2 px-3 py-2 text-left text-xs text-ink-200" data-testid="node-comments-toggle">
        <span className="truncate font-medium">{label}</span>
        <span className="ml-auto shrink-0 text-ink-400">{thread.length ? `${thread.length} kommentar${thread.length === 1 ? "" : "er"}` : "Kommentér"}</span>
      </button>
      {open && (
        <div className="border-t border-ink-700 p-3">
          <Comments target={{ kind: "node", id: node.id, label }} />
        </div>
      )}
    </div>
  );
}

function ToolBtn({ label, children, ...rest }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button title={label} aria-label={label} className="focus-ring grid h-8 w-8 place-items-center rounded text-ink-200 hover:bg-ink-700 disabled:opacity-30 pointer-coarse:h-10 pointer-coarse:w-10" {...rest}>
      {children}
    </button>
  );
}

function NodeCard({
  n, data, selected, linking, linkTarget, editing, onPointerDown, onStartLink, onOpen, onEdit, onText, onDoneEdit, onDelete,
}: {
  n: BoardNode;
  data: CaseData;
  selected: boolean;
  linking: boolean;
  linkTarget: boolean;
  editing: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onStartLink: () => void;
  onOpen: () => void;
  onEdit: () => void;
  onText: (t: string) => void;
  onDoneEdit: () => void;
  onDelete: () => void;
}) {
  const w = NODE_W[n.type];
  const rot = ((n.id.charCodeAt(0) + n.id.charCodeAt(1)) % 5) - 2;
  const item = n.type === "item" ? data.items.find((i) => i.id === n.refId) : undefined;
  const suspect = n.type === "suspect" ? data.suspects.find((s) => s.id === n.refId) : undefined;

  let body: React.ReactNode;
  if (item) {
    body = (
      <div className="bg-[#f4f1ea] p-2 pb-2.5 text-paper-ink shadow-[0_8px_20px_rgba(0,0,0,0.55)]">
        {item.thumbnail ? (
          <Scene id={item.thumbnail} className="aspect-[4/3] w-full" sizes="240px" />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col gap-1 bg-paper p-2.5">
            <div className="h-1.5 w-2/3 bg-paper-ink/40" />
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-1 bg-paper-ink/15" style={{ width: `${92 - ((i * 17) % 40)}%` }} />
            ))}
          </div>
        )}
        <div className="mt-1.5 font-mono text-[10px] font-bold text-signal-600">{item.code}</div>
        <div className="text-[11.5px] leading-tight font-semibold">{item.title}</div>
        <button data-nodrag onClick={onOpen} className="mt-1 text-[10px] font-semibold text-paper-ink/60 underline hover:text-paper-ink">
          Åbn
        </button>
      </div>
    );
  } else if (n.type === "location") {
    const loc = n.origin === "case" ? data.geo.locations.find((l) => l.id === n.refId) : undefined;
    const color = loc ? MARKER_COLORS[loc.kind].fill : n.origin === "osm" ? "#f4f4f5" : MARKER_COLORS.important.fill;
    body = (
      <div className="bg-[#f4f1ea] p-2.5 pt-5 text-paper-ink shadow-[0_8px_20px_rgba(0,0,0,0.55)]">
        <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-paper-ink/60">
          <span className="h-3 w-3 rounded-full border border-black/30" style={{ background: color }} />
          {n.origin === "case" ? "Sagssted (fiktivt)" : n.origin === "osm" ? "Virkeligt sted · OSM" : "Kortnål"}
        </div>
        <div className="text-[12.5px] leading-tight font-semibold">{loc?.name ?? n.text}</div>
        <div className="mt-0.5 text-[10.5px] leading-snug text-paper-ink/65">{loc?.caseAddress ?? n.subtitle}</div>
      </div>
    );
  } else if (n.type === "event") {
    const ev = data.timeline.find((t) => t.id === n.refId);
    body = (
      <div className="border-l-4 border-sky-600 bg-[#eef1f4] p-2.5 pt-5 text-paper-ink shadow-[0_8px_20px_rgba(0,0,0,0.55)]">
        <div className="flex items-center gap-1 font-mono text-[10px] font-bold text-sky-800">
          <CalendarClock size={11} /> {ev ? formatEventTime(ev.at) : ""}
        </div>
        <div className="mt-0.5 text-[12px] leading-tight font-semibold">{ev?.title ?? n.text}</div>
        {ev && <div className="mt-1 text-[10px] text-paper-ink/60 uppercase">{ev.kind === "verified" ? "Dokumenteret" : "Forklaring"}</div>}
      </div>
    );
  } else if (n.type === "period") {
    body = (
      <div className="min-h-[86px] border-t-4 border-sky-500 bg-[#dfe9f2] p-3 text-[#13202c] shadow-[0_8px_20px_rgba(0,0,0,0.55)]" onDoubleClick={onEdit}>
        <div className="mb-1 flex items-center gap-1 text-[10px] font-bold tracking-[0.18em] text-sky-800 uppercase">
          <Hourglass size={11} /> Tidsperiode
        </div>
        {editing ? (
          <textarea
            autoFocus
            value={n.text ?? ""}
            onChange={(e) => onText(e.target.value)}
            onBlur={onDoneEdit}
            rows={3}
            className="w-full resize-none bg-transparent text-[13px] leading-snug outline-none"
            placeholder="Fx 22:02–23:16 · bilen væk fra hotellet"
          />
        ) : (
          <p className="text-[13px] leading-snug whitespace-pre-wrap">{n.text || <span className="opacity-50">Tryk igen for at skrive …</span>}</p>
        )}
      </div>
    );
  } else if (suspect || n.type === "victim") {
    const p = suspect ?? data.victim;
    body = (
      <div className="bg-[#f4f1ea] p-2 pb-3 text-paper-ink shadow-[0_8px_20px_rgba(0,0,0,0.55)]">
        <Portrait id={p.portrait} />
        <div className="mt-1.5 text-center text-[12px] font-semibold">{p.name}</div>
        <div className="text-center text-[10px] text-paper-ink/60 uppercase">{suspect ? suspect.role : "Offer"}</div>
      </div>
    );
  } else {
    const isTheory = n.type === "theory";
    body = (
      <div
        className={cx(
          "min-h-[110px] p-3 shadow-[0_8px_20px_rgba(0,0,0,0.55)]",
          isTheory ? "border-t-4 border-signal-600 bg-[#f4efe2] text-paper-ink" : "bg-[#e9d675] text-[#2a2410]",
        )}
        onDoubleClick={onEdit}
      >
        <div className={cx("mb-1 text-[10px] font-bold tracking-[0.18em] uppercase", isTheory ? "text-signal-600" : "text-[#2a2410]/60")}>
          {isTheory ? "Teori" : "Note"}
        </div>
        {editing ? (
          <textarea
            autoFocus
            value={n.text ?? ""}
            onChange={(e) => onText(e.target.value)}
            onBlur={onDoneEdit}
            rows={isTheory ? 6 : 4}
            className="w-full resize-none bg-transparent text-[13px] leading-snug outline-none"
            placeholder={isTheory ? "Hvem, hvorfor, hvordan …" : "Skriv en note …"}
          />
        ) : (
          <p className="text-[13px] leading-snug whitespace-pre-wrap" style={{ fontFamily: isTheory ? undefined : "'Segoe Print', 'Bradley Hand', cursive" }}>
            {n.text || <span className="opacity-50">Tryk igen for at skrive …</span>}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={cx("group absolute", linkTarget && "cursor-crosshair")}
      style={{ left: n.x, top: n.y, width: w, transform: `rotate(${rot * 0.6}deg)` }}
      data-node-id={n.id}
      onPointerDown={onPointerDown}
    >
      <div className={cx("relative transition-shadow", selected && "outline-2 outline-offset-4 outline-signal-400", linking && "outline-2 outline-offset-4 outline-dashed outline-signal-400", linkTarget && "hover:outline-2 hover:outline-offset-4 hover:outline-signal-300")}>
        {body}
        <span className="absolute top-1 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-black/40 bg-[radial-gradient(circle_at_35%_35%,#ff8a8f,#a4232b_60%)] shadow-[0_2px_3px_rgba(0,0,0,0.6)]" />
      </div>
      <div className={cx("absolute -top-3 -right-3 flex gap-1 transition-opacity", selected ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
        <button data-nodrag title="Forbind" aria-label="Forbind" onClick={onStartLink} className="grid h-7 w-7 place-items-center rounded-full border border-ink-600 bg-ink-900 text-ink-100 shadow hover:bg-signal-600 pointer-coarse:h-9 pointer-coarse:w-9">
          <Link2 size={12} />
        </button>
        <button data-nodrag title="Fjern" aria-label="Fjern fra tavle" onClick={onDelete} className="grid h-7 w-7 place-items-center rounded-full border border-ink-600 bg-ink-900 text-ink-100 shadow hover:bg-signal-700 pointer-coarse:h-9 pointer-coarse:w-9">
          <X size={12} />
        </button>
      </div>
    </div>
  );
}

function PlacesPalette({
  data, flags, places, onBoard, onAdd,
}: {
  data: CaseData;
  flags: ReadonlySet<string>;
  places: BoardPlace[];
  onBoard: Set<string>;
  onAdd: (n: Omit<BoardNode, "id" | "x" | "y">, label: string) => void;
}) {
  const locations = data.geo.locations.filter((l) => isMet(l, flags));
  const events = visibleTimeline(data, flags);
  const row = "mb-1 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs text-ink-200 hover:bg-ink-800 disabled:opacity-35";
  return (
    <div>
      <div className="px-2 pt-1 pb-1 text-[10px] tracking-widest text-ink-400 uppercase">Sagssteder</div>
      {locations.map((l) => {
        const added = onBoard.has(`location:${l.id}`);
        return (
          <button key={l.id} disabled={added} className={row} onClick={() => onAdd({ type: "location", refId: l.id, origin: "case", text: l.name, subtitle: l.caseAddress }, l.name)}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: MARKER_COLORS[l.kind].fill }} />
            <span className="flex-1 truncate">{l.name}</span>
            {added ? <span className="text-[10px] text-ink-400">På tavlen</span> : <Plus size={13} className="text-ink-400" />}
          </button>
        );
      })}
      <div className="px-2 pt-3 pb-1 text-[10px] tracking-widest text-ink-400 uppercase">Fra kortet</div>
      {places.length === 0 && <p className="px-2 pb-1 text-[11px] text-ink-400">Tilføj steder fra efterforskningskortet for at bruge dem her.</p>}
      {places.map((p) => {
        const added = onBoard.has(`location:${p.id}`);
        return (
          <button key={p.id} disabled={added} className={row} onClick={() => onAdd({ type: "location", refId: p.id, origin: p.origin, text: p.name, subtitle: p.subtitle }, p.name)}>
            <MapPin size={12} className="shrink-0 text-ink-400" />
            <span className="flex-1 truncate">{p.name}</span>
            {added ? <span className="text-[10px] text-ink-400">På tavlen</span> : <Plus size={13} className="text-ink-400" />}
          </button>
        );
      })}
      <div className="px-2 pt-3 pb-1 text-[10px] tracking-widest text-ink-400 uppercase">Hændelser</div>
      {events.map((e) => {
        const added = onBoard.has(`event:${e.id}`);
        return (
          <button key={e.id} disabled={added} className={row} onClick={() => onAdd({ type: "event", refId: e.id, text: e.title }, e.title)}>
            <span className="w-10 shrink-0 font-mono text-[10px] text-sky-300">{formatEventTime(e.at)}</span>
            <span className="flex-1 truncate">{e.title}</span>
            {added ? <span className="text-[10px] text-ink-400">På tavlen</span> : <Plus size={13} className="text-ink-400" />}
          </button>
        );
      })}
    </div>
  );
}
