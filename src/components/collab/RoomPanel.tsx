"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, LogOut, Radio, Share2, UserRound, Users, X } from "lucide-react";
import { useRoom } from "@/lib/collab/RoomProvider";
import { supabaseConfigured } from "@/lib/collab/transport";
import { Button, cx } from "@/components/ui/primitives";

const VIEW_LABELS: Record<string, string> = {
  overview: "sagsoverblik", scene: "gerningssted", victim: "offer", suspects: "mistænkte", evidence: "beviser",
  documents: "dokumenter", interrogations: "afhøringer", timeline: "tidslinje", map: "kortet", board: "tavlen", report: "slutrapport",
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

export function PeerDots({ max = 5 }: { max?: number }) {
  const { me, peers } = useRoom();
  const all = [{ ...me, view: undefined as string | undefined }, ...peers];
  return (
    <div className="flex -space-x-1.5">
      {all.slice(0, max).map((p) => (
        <span
          key={p.id}
          title={p.id === me.id ? `${p.name} (dig)` : `${p.name}${p.view ? ` · på ${VIEW_LABELS[p.view] ?? p.view}` : ""}`}
          className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink-900 text-[9px] font-bold text-white"
          style={{ background: p.color }}
        >
          {initials(p.name)}
        </span>
      ))}
      {all.length > max && <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink-900 bg-ink-600 text-[9px] text-white">+{all.length - max}</span>}
    </div>
  );
}

export function RoomBadge() {
  const room = useRoom();
  const [open, setOpen] = useState(false);
  const live = room.status === "live";
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="focus-ring flex w-full items-center gap-2 rounded-[4px] border border-ink-700 bg-ink-850 px-3 py-2 text-left hover:border-ink-600"
        aria-label="Efterforskningshold"
      >
        <span className={cx("h-2 w-2 shrink-0 rounded-full", room.status === "error" ? "bg-signal-400" : live ? "bg-ok" : "bg-amber-cf")} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-medium text-ink-100">{room.shared ? `Delt rum ${room.code?.toUpperCase()}` : "Solo-efterforskning"}</span>
          <span className="block truncate text-[10px] text-ink-400">
            {room.shared ? `${room.peers.length + 1} online · ${room.transport === "supabase" ? "live" : "kun denne browser"}` : "Inviter kolleger"}
          </span>
        </span>
        <PeerDots max={3} />
      </button>
      {open && <RoomDialog onClose={() => setOpen(false)} />}
    </>
  );
}

export function RoomDialog({ onClose }: { onClose: () => void }) {
  const room = useRoom();
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState(room.me.name);
  const [mounted, setMounted] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Rendered into <body>: an ancestor with a transform/backdrop filter would otherwise trap the fixed overlay.
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    if (!room.inviteUrl) return;
    try {
      await navigator.clipboard.writeText(room.inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the link is visible and selectable */
    }
  };

  const share = async () => {
    if (!room.inviteUrl) return;
    try {
      await navigator.share({ title: "CASEFILE – efterforsk med mig", text: `Kom med i min efterforskning. Rumkode ${room.code?.toUpperCase()}`, url: room.inviteUrl });
    } catch {
      /* cancelled or unsupported: copying still works */
    }
  };

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Efterforskningshold" className="w-full max-w-md rounded-md border border-ink-700 bg-ink-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-700 py-2 pr-2 pl-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink-50">
            <Users size={16} className="text-signal-400" /> Efterforskningshold
          </h2>
          <button onClick={onClose} aria-label="Luk" className="focus-ring grid h-10 w-10 place-items-center rounded text-ink-400 hover:text-ink-100">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-5 p-5 text-sm">
          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs text-ink-400">
              <UserRound size={13} /> Dit navn (vises for holdet)
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => room.setMyName(name.trim())}
              maxLength={40}
              className="focus-ring w-full rounded-[4px] border border-ink-600 bg-ink-850 px-3 py-2 text-ink-100"
            />
          </label>

          {room.shared ? (
            <div className="space-y-3">
              <div className="rounded-[4px] border border-ink-700 bg-ink-850 p-3">
                <div className="text-[10px] tracking-widest text-ink-400 uppercase">Rumkode</div>
                <div className="font-mono text-xl tracking-[0.2em] text-ink-50">{room.code?.toUpperCase()}</div>
                {room.inviteUrl && (
                  <>
                    <p className="mt-2 text-xs text-ink-300">Send linket til dine kolleger. Når de åbner det, er I i samme rum.</p>
                    <div className="mt-2 flex items-center gap-2">
                      <input readOnly value={room.inviteUrl} aria-label="Invitationslink" className="min-w-0 flex-1 truncate rounded border border-ink-700 bg-ink-900 px-2 py-2 font-mono text-[11px] text-ink-300" onFocus={(e) => e.target.select()} />
                      <Button className="min-h-9 px-2.5 text-xs" onClick={copy}>
                        {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Kopieret" : "Kopiér link"}
                      </Button>
                    </div>
                    {canShare && (
                      <Button className="mt-2 w-full text-xs" onClick={share}>
                        <Share2 size={13} /> Send invitation …
                      </Button>
                    )}
                  </>
                )}
              </div>
              <div>
                <div className="mb-1.5 text-xs text-ink-400">Online nu</div>
                <ul className="space-y-1">
                  {[{ ...room.me, view: undefined as string | undefined }, ...room.peers].map((p) => (
                    <li key={p.id} className="flex items-center gap-2 text-[13px] text-ink-200">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                      {p.name}
                      {p.id === room.me.id ? <span className="text-ink-400">(dig)</span> : p.view && <span className="text-ink-400">· på {VIEW_LABELS[p.view] ?? p.view}</span>}
                    </li>
                  ))}
                </ul>
                {room.peers.length === 0 && <p className="mt-1.5 text-xs text-ink-400">Ingen andre endnu – del linket ovenfor.</p>}
              </div>
              <p className="flex items-start gap-2 rounded-[4px] border border-ink-700 p-2.5 text-xs text-ink-400">
                <Radio size={14} className="mt-0.5 shrink-0 text-ink-300" />
                {room.transport === "supabase"
                  ? "I deler kort, alibi-vurderinger, tavlen, fund, chat og stemmer live."
                  : "Supabase er ikke konfigureret i denne build – rummet synkroniserer kun mellem faner i denne browser."}
                {room.status === "error" && <span className="text-signal-300"> Forbindelsesfejl: {room.statusDetail}</span>}
              </p>
              <Button variant="danger" className="w-full" onClick={() => { room.leaveRoom(); onClose(); }}>
                <LogOut size={14} /> Forlad rummet (fortsæt solo)
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-ink-200">Løs sagen sammen med andre. Sådan gør du:</p>
              <ol className="space-y-1.5 text-[13px] text-ink-300">
                {["Opret et rum nedenfor.", "Send linket til dine kolleger.", "De åbner linket – så deler I kort, tavle, fund og chat."].map((t, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink-750 font-mono text-[11px] text-ink-100">{i + 1}</span>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="text-xs text-ink-400">Den, der opretter rummet, bliver leder. Alle stemmer om gerningspersonen, og lederen sender holdets rapport.</p>
              <Button variant="primary" className="w-full" onClick={() => room.createRoom()}>
                <Users size={14} /> Opret delt rum
              </Button>
              <div className="pt-1 text-xs text-ink-400">Har du fået en kode af en kollega?</div>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  room.joinRoom(joinCode);
                }}
              >
                <input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Rumkode, fx ABCD-EFGH"
                  aria-label="Rumkode"
                  className="focus-ring min-w-0 flex-1 rounded-[4px] border border-ink-600 bg-ink-850 px-3 py-2 font-mono text-ink-100 uppercase placeholder:normal-case"
                />
                <Button type="submit" disabled={joinCode.trim().length < 4}>
                  Deltag
                </Button>
              </form>
              {!supabaseConfigured && <p className="text-xs text-ink-400">Bemærk: Supabase er ikke konfigureret i denne build, så rum virker kun i denne browser.</p>}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
