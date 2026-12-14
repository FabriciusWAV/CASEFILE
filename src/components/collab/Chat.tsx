"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Crown, FileText, LayoutGrid, MapPin, MessagesSquare, Send, Trash2, X } from "lucide-react";
import { useRoom } from "@/lib/collab/RoomProvider";
import { MAX_CHAT, splitCodes, useChat, useComments, useLeader, type ChatMessage } from "@/lib/collab/team";
import type { ChatRef } from "@/lib/collab/types";
import { useCaseUI } from "@/components/case/CaseContext";
import { useCase } from "@/lib/game/store";
import { Button, cx } from "@/components/ui/primitives";

const VIEW_LABELS: Record<string, string> = {
  overview: "sagsoverblik", scene: "gerningssted", victim: "offer", suspects: "mistænkte", evidence: "beviser",
  documents: "dokumenter", interrogations: "afhøringer", timeline: "tidslinje", map: "kortet", board: "tavlen", report: "slutrapport",
};

const time = (ms: number) => new Date(ms).toLocaleTimeString("da-DK", { hour: "2-digit", minute: "2-digit" });

const REF_ICON = { location: MapPin, marker: MapPin, node: LayoutGrid, item: FileText } as const;

/** Message text with case-item codes (E-07, D-02 …) turned into links that open the item. */
function MessageText({ text }: { text: string }) {
  const ui = useCaseUI();
  const { data, progress } = useCase(ui.caseId);
  return (
    <>
      {splitCodes(text).map((part, i) => {
        const item = part.code ? data?.items.find((it) => it.code === part.code) : undefined;
        // Only link material this player has unlocked; otherwise the code stays plain text.
        if (item && progress.discovered.includes(item.id))
          return (
            <button key={i} onClick={() => ui.openItem(item.id)} className="rounded bg-signal-700/25 px-1 font-mono text-[12px] text-signal-300 hover:bg-signal-700/40" title={item.title}>
              {part.text}
            </button>
          );
        return <span key={i}>{part.text}</span>;
      })}
    </>
  );
}

function Message({ m, showRef, onDelete }: { m: ChatMessage; showRef: boolean; onDelete?: () => void }) {
  const room = useRoom();
  const mine = m.author === room.me.id;
  const peer = room.peers.find((p) => p.id === m.author);
  const color = mine ? room.me.color : peer?.color ?? "#6b7280";
  const Icon = m.data.ref ? REF_ICON[m.data.ref.kind] : null;
  return (
    <li className="group flex gap-2.5" data-testid="chat-message">
      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 text-[11px]">
          <span className="font-semibold text-ink-200">{mine ? "Dig" : m.authorName}</span>
          <span className="font-mono text-ink-400">{time(m.updatedAt)}</span>
          {mine && onDelete && (
            <button onClick={onDelete} aria-label="Slet besked" className="focus-ring -my-1 ml-auto grid h-7 w-7 place-items-center rounded text-ink-400 opacity-0 group-hover:opacity-100 hover:text-signal-300 focus-visible:opacity-100 pointer-coarse:opacity-100">
              <Trash2 size={12} />
            </button>
          )}
        </div>
        {showRef && m.data.ref && Icon && (
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-400">
            <Icon size={11} /> {m.data.ref.label}
          </div>
        )}
        <p className="text-[13px] leading-relaxed break-words whitespace-pre-wrap text-ink-100">
          <MessageText text={m.data.text} />
        </p>
      </div>
    </li>
  );
}

function Composer({ onSend, placeholder, testId }: { onSend: (t: string) => void; placeholder: string; testId?: string }) {
  const [text, setText] = useState("");
  const submit = () => {
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
        maxLength={MAX_CHAT}
        placeholder={placeholder}
        aria-label={placeholder}
        data-testid={testId}
        className="focus-ring max-h-28 min-h-[38px] min-w-0 flex-1 resize-none rounded-[4px] border border-ink-600 bg-ink-950 px-3 py-2 text-[13px] text-ink-100 placeholder:text-ink-400"
      />
      <Button type="submit" variant="primary" className="h-[38px] px-3" disabled={!text.trim()} aria-label="Send">
        <Send size={14} />
      </Button>
    </form>
  );
}

/** Comment thread on one thing (case location, marker, board card). Only in shared rooms. */
export function Comments({ target }: { target: ChatRef }) {
  const room = useRoom();
  const { thread, send, remove } = useComments(target);
  if (!room.shared) return null;
  return (
    <div className="space-y-2" data-testid="comments">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
        <MessagesSquare size={12} /> Holdets kommentarer {thread.length > 0 && <span className="text-ink-400">({thread.length})</span>}
      </div>
      {thread.length > 0 && (
        <ul className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
          {thread.map((m) => (
            <Message key={m.id} m={m} showRef={false} onDelete={() => remove(m.id)} />
          ))}
        </ul>
      )}
      <Composer onSend={(t) => send(t, target)} placeholder="Skriv en kommentar til holdet …" testId="comment-input" />
    </div>
  );
}

/** Header button + slide-over with the team, roles and the chat. */
export function TeamButton() {
  const room = useRoom();
  const { unread, markRead } = useChat();
  const [open, setOpen] = useState(false);
  if (!room.shared) return null;
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          markRead();
        }}
        data-testid="team-button"
        aria-label={unread ? `Holdchat, ${unread} ulæste` : "Holdchat"}
        className="focus-ring relative flex min-h-9 items-center gap-1.5 rounded-[4px] border border-ink-700 px-2.5 py-1 text-ink-200 hover:border-ink-500"
      >
        <MessagesSquare size={14} /> <span className="hidden sm:inline">Hold</span>
        {unread > 0 && (
          <span data-testid="team-unread" className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-signal-500 px-1 text-[9px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open &&
        createPortal(
        <TeamPanel
          onClose={() => {
            markRead();
            setOpen(false);
          }}
        />,
          document.body,
        )}
    </>
  );
}

function TeamPanel({ onClose }: { onClose: () => void }) {
  const room = useRoom();
  const { messages, send, remove, markRead } = useChat();
  const lead = useLeader();
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the newest message in view and count it as read while the panel is open.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    markRead();
  }, [messages.length, markRead]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const members = [{ ...room.me, view: undefined as string | undefined }, ...room.peers];
  return (
    <div className="fixed inset-0 z-[55] flex justify-end bg-black/40" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Holdet"
        data-testid="team-panel"
        className="flex h-full w-full max-w-sm flex-col border-l border-ink-700 bg-ink-900 shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-ink-700 px-4 py-1.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-50">
            <MessagesSquare size={16} className="text-signal-400" /> Holdet · rum {room.code?.toUpperCase()}
          </h2>
          <button onClick={onClose} aria-label="Luk" className="focus-ring -mr-2 grid h-10 w-10 place-items-center rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-ink-800 px-4 py-3">
          <ul className="space-y-1.5" data-testid="team-members">
            {members.map((p) => {
              const leads = lead.leader?.investigatorId === p.id;
              return (
                <li key={p.id} className="flex items-center gap-2 text-[13px] text-ink-200">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                  <span className="truncate">{p.name}</span>
                  {p.id === room.me.id && <span className="text-ink-400">(dig)</span>}
                  {p.view && <span className="truncate text-[11px] text-ink-400">· på {VIEW_LABELS[p.view] ?? p.view}</span>}
                  <span className="ml-auto flex shrink-0 items-center gap-1.5">
                    {leads ? (
                      <span className="flex items-center gap-1 rounded-[3px] border border-amber-cf/40 bg-amber-cf/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-cf uppercase" data-testid="leader-badge">
                        <Crown size={10} /> Leder
                      </span>
                    ) : (
                      <span className="text-[10px] tracking-wider text-ink-400 uppercase">Efterforsker</span>
                    )}
                    {lead.isLeader && !leads && (
                      <button onClick={() => lead.handOver(p.id, p.name)} className="rounded border border-ink-700 px-1.5 py-0.5 text-[10px] text-ink-300 hover:border-ink-500" data-testid="hand-over">
                        Gør til leder
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          {lead.canClaim && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[4px] border border-ink-700 bg-ink-850 p-2 text-[12px] text-ink-300">
              {lead.leader ? `${lead.leader.name} (leder) er ikke online.` : "Holdet har ingen leder."}
              <Button className="shrink-0 px-2 py-1 text-xs" onClick={lead.claim} data-testid="claim-lead">
                <Crown size={12} /> Bliv leder
              </Button>
            </div>
          )}
          <p className="mt-2 text-[11px] leading-relaxed text-ink-400">
            Lederen afleverer holdets slutrapport, når I har stemt. Alle kan efterforske, kommentere og stemme.
          </p>
        </div>

        <ul ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3" data-testid="chat-list">
          {messages.length === 0 && (
            <li className="py-8 text-center text-xs leading-relaxed text-ink-400">
              <span className="block text-[13px] text-ink-200">Ingen beskeder endnu.</span>
              Del et fund med holdet. Skriv en kode som E-20, så bliver den et link, kollegerne kan trykke på.
            </li>
          )}
          {messages.map((m) => (
            <Message key={m.id} m={m} showRef onDelete={() => remove(m.id)} />
          ))}
        </ul>
        <div className="border-t border-ink-700 p-3">
          <Composer onSend={(t) => send(t)} placeholder="Skriv til holdet …" testId="chat-input" />
        </div>
      </aside>
    </div>
  );
}
