"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRoom } from "./RoomProvider";
import type { ChatData, ChatRef, LeaderData, SharedRecord, VoteData } from "./types";

export type ChatMessage = SharedRecord<ChatData> & { data: ChatData };

const readKey = (code: string) => `casefile.chat.read.${code}`;
const msgId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
export const MAX_CHAT = 500;

/** Team chat. A comment is a chat message with a ref (case location, marker, board card, item). */
export function useChat() {
  const room = useRoom();
  const messages = useMemo(() => room.list<ChatData>("chat"), [room]);

  const send = useCallback(
    (text: string, ref?: ChatRef) => {
      const t = text.trim().slice(0, MAX_CHAT);
      if (!t) return;
      room.upsert<ChatData>("chat", msgId(), ref ? { text: t, ref } : { text: t });
    },
    [room],
  );

  const remove = useCallback((id: string) => room.remove("chat", id), [room]);

  // Unread = messages from others newer than the last time this player opened the chat.
  const [readAt, setReadAt] = useState(0);
  useEffect(() => {
    if (!room.code) return;
    setReadAt(Number(localStorage.getItem(readKey(room.code)) ?? 0));
  }, [room.code]);
  const markRead = useCallback(() => {
    if (!room.code) return;
    const now = Date.now();
    localStorage.setItem(readKey(room.code), String(now));
    setReadAt(now);
  }, [room.code]);
  const unread = messages.filter((m) => m.author !== room.me.id && m.updatedAt > readAt).length;

  return { messages, send, remove, unread, markRead, readAt };
}

export function useComments(ref: Pick<ChatRef, "kind" | "id">) {
  const { messages, send, remove } = useChat();
  const thread = messages.filter((m) => m.data.ref?.kind === ref.kind && m.data.ref.id === ref.id);
  return { thread, send, remove };
}

/** Team roles: one leader, everyone else is an investigator. */
export function useLeader() {
  const room = useRoom();
  const rec = room.records.get("role:leader");
  const leader = rec && !rec.deleted ? (rec.data as LeaderData) : null;
  const online = new Set([room.me.id, ...room.peers.map((p) => p.id)]);
  const isLeader = !!leader && leader.investigatorId === room.me.id;
  const leaderOnline = !!leader && online.has(leader.investigatorId);
  /** Anyone may take the lead when nobody leads, or the leader has left the room. */
  const canClaim = room.shared && room.status === "live" && !isLeader && !leaderOnline;

  const setLeader = useCallback(
    (investigatorId: string, name: string) => room.upsert<LeaderData>("role", "leader", { investigatorId, name }),
    [room],
  );
  const claim = useCallback(() => setLeader(room.me.id, room.me.name), [room.me, setLeader]);

  // Keep the leader's display name current.
  useEffect(() => {
    if (isLeader && leader && leader.name !== room.me.name) setLeader(room.me.id, room.me.name);
  }, [isLeader, leader, room.me, setLeader]);

  return { leader, isLeader, leaderOnline, canClaim, claim, handOver: setLeader };
}

export function useVotes() {
  const room = useRoom();
  const votes = room.list<VoteData>("vote");
  const mine = votes.find((v) => v.author === room.me.id);
  const cast = useCallback((v: VoteData) => room.upsert<VoteData>("vote", room.me.id, v), [room]);
  const withdraw = useCallback(() => room.remove("vote", room.me.id), [room]);
  return { votes, mine, cast, withdraw };
}

/** Most common value; ties go to the earliest vote (stable). */
export function majority(values: (string | undefined)[]): { value?: string; count: number } {
  const counts = new Map<string, number>();
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: string | undefined;
  let n = 0;
  for (const [v, c] of counts) if (c > n) [best, n] = [v, c];
  return { value: best, count: n };
}

/** Splits text into plain parts and case-item codes (E-07, D-02 …) so they can be linked. */
export function splitCodes(text: string): { text: string; code?: string }[] {
  const out: { text: string; code?: string }[] = [];
  const re = /\b([ED]-\d{2})\b/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], code: m[1] });
    last = m.index! + m[1].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
