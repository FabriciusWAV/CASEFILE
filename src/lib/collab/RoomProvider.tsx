"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useCase } from "@/lib/game/store";
import type { Collection, Investigator, Peer, ProgressData, SharedRecord } from "./types";
import { LocalTransport, SupabaseTransport, newer, supabaseConfigured, type RoomTransport } from "./transport";

const ME_KEY = "casefile.investigator";
const roomKey = (caseId: string) => `casefile.room.current.${caseId}`;
const COLORS = ["#e5484d", "#f5a524", "#3e8ed0", "#9b6ce0", "#2fb37c", "#e86fb4", "#20b5c4", "#d6893a"];
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

const rid = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ALPHABET[b % ALPHABET.length]).join("");

export const newRoomCode = () => `${rid(4)}-${rid(4)}`;
export const normaliseCode = (c: string) => c.trim().toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20);

function loadMe(): Investigator {
  try {
    const saved = JSON.parse(localStorage.getItem(ME_KEY) ?? "null") as Investigator | null;
    if (saved?.id && saved.name) return saved;
  } catch {
    /* ignore */
  }
  const me = { id: rid(10), name: `Efterforsker ${Math.floor(100 + Math.random() * 900)}`, color: COLORS[Math.floor(Math.random() * COLORS.length)] };
  localStorage.setItem(ME_KEY, JSON.stringify(me));
  return me;
}

export type RoomStatus = "connecting" | "live" | "offline" | "error";

interface RoomContextValue {
  me: Investigator;
  setMyName: (name: string) => void;
  /** null = solo investigation (still saved locally and synced between own tabs). */
  code: string | null;
  shared: boolean;
  transport: "local" | "supabase";
  status: RoomStatus;
  statusDetail?: string;
  peers: Peer[];
  records: Map<string, SharedRecord>;
  list: <T>(c: Collection) => (SharedRecord<T> & { data: T })[];
  upsert: <T>(c: Collection, id: string, data: T) => void;
  remove: (c: Collection, id: string) => void;
  createRoom: () => string;
  joinRoom: (code: string) => void;
  leaveRoom: () => void;
  inviteUrl: string | null;
  setView: (view: string) => void;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({ caseId, children }: { caseId: string; children: React.ReactNode }) {
  const { progress, mergeFlags, ready } = useCase(caseId);
  const [me, setMe] = useState<Investigator | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [initialised, setInitialised] = useState(false);
  const [records, setRecords] = useState<Map<string, SharedRecord>>(new Map());
  const [peers, setPeers] = useState<Peer[]>([]);
  const [status, setStatus] = useState<RoomStatus>("connecting");
  const [statusDetail, setStatusDetail] = useState<string>();
  const [view, setView] = useState("overview");
  const transportRef = useRef<RoomTransport | null>(null);
  /** Set by createRoom: the creator becomes team leader once the new room is live. */
  const pendingLeader = useRef(false);
  /** The room whose connection is actually live (status alone may still describe the previous room). */
  const [liveRoom, setLiveRoom] = useState<string | null>(null);
  const meRef = useRef<Investigator | null>(null);
  meRef.current = me;

  // Identity and room selection (URL ?rum=CODE wins over the remembered room).
  useEffect(() => {
    setMe(loadMe());
    const fromUrl = new URLSearchParams(window.location.search).get("rum");
    const c = fromUrl ? normaliseCode(fromUrl) : localStorage.getItem(roomKey(caseId));
    if (c && c.length >= 4) {
      setCode(c);
      localStorage.setItem(roomKey(caseId), c);
    }
    setInitialised(true);
  }, [caseId]);

  const shared = code !== null;
  const room = me ? (shared ? `${caseId}-${code}` : `${caseId}-solo-${me.id}`) : null;
  const kind: "local" | "supabase" = shared && supabaseConfigured ? "supabase" : "local";

  // Connect / reconnect when the room changes.
  useEffect(() => {
    if (!initialised || !room || !meRef.current) return;
    let alive = true;
    const t: RoomTransport = kind === "supabase" ? new SupabaseTransport() : new LocalTransport();
    transportRef.current = t;
    setRecords(new Map());
    setPeers([]);
    setStatus("connecting");
    const apply = (r: SharedRecord) =>
      setRecords((prev) => {
        const k = `${r.collection}:${r.id}`;
        if (!newer(r, prev.get(k))) return prev;
        const next = new Map(prev);
        next.set(k, r);
        return next;
      });
    t.connect(room, { ...meRef.current, lastSeen: Date.now(), view }, {
      onRecord: (r) => alive && apply(r),
      onPeers: (p) => alive && setPeers(p),
      onStatus: (s, d) => {
        if (!alive) return;
        setStatus(s);
        setStatusDetail(d);
        setLiveRoom(s === "live" ? room : null);
      },
    })
      .then((initial) => {
        if (!alive) return;
        setRecords((prev) => {
          const next = new Map(prev);
          for (const r of initial) {
            const k = `${r.collection}:${r.id}`;
            if (newer(r, next.get(k))) next.set(k, r);
          }
          return next;
        });
      })
      .catch((e: Error) => {
        if (!alive) return;
        setStatus("error");
        setStatusDetail(e.message);
      });
    return () => {
      alive = false;
      t.disconnect();
      if (transportRef.current === t) transportRef.current = null;
    };
    // `view` is sent via updatePresence below; reconnecting on view change would be wasteful.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialised, room, kind]);

  useEffect(() => {
    if (me) transportRef.current?.updatePresence({ ...me, lastSeen: Date.now(), view });
  }, [me, view, status]);

  const write = useCallback(
    (c: Collection, id: string, data: unknown, deleted = false) => {
      const who = meRef.current;
      if (!room || !who) return;
      const r: SharedRecord = { room, collection: c, id, data, updatedAt: Date.now(), author: who.id, authorName: who.name, deleted };
      setRecords((prev) => {
        const next = new Map(prev);
        next.set(`${c}:${id}`, r);
        return next;
      });
      transportRef.current?.publish(r).catch((e: Error) => {
        setStatus("error");
        setStatusDetail(e.message);
      });
    },
    [room],
  );

  const upsert = useCallback(<T,>(c: Collection, id: string, data: T) => write(c, id, data), [write]);

  useEffect(() => {
    if (status !== "live" || liveRoom !== room || !pendingLeader.current || !me || !shared) return;
    pendingLeader.current = false;
    write("role", "leader", { investigatorId: me.id, name: me.name });
  }, [status, liveRoom, room, me, shared, write]);
  const remove = useCallback((c: Collection, id: string) => write(c, id, null, true), [write]);

  const list = useCallback(
    <T,>(c: Collection) =>
      [...records.values()].filter((r) => r.collection === c && !r.deleted).sort((a, b) => a.updatedAt - b.updatedAt) as (SharedRecord<T> & { data: T })[],
    [records],
  );

  /* ---------- team progress: share discoveries, merge others' ---------- */
  const flagsKey = progress.flags.join("|");
  useEffect(() => {
    if (!shared || !ready || !me || status !== "live") return;
    const t = setTimeout(() => upsert<ProgressData>("progress", me.id, { flags: progress.flags, discovered: progress.discovered.length }), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shared, ready, me, status, flagsKey, upsert]);

  useEffect(() => {
    if (!shared || !ready || !me) return;
    const own = new Set(progress.flags);
    for (const r of records.values()) {
      if (r.collection !== "progress" || r.deleted || r.author === me.id) continue;
      const theirs = (r.data as ProgressData).flags ?? [];
      const fresh = theirs.filter((f) => !own.has(f));
      if (fresh.length) {
        mergeFlags(fresh, r.authorName);
        fresh.forEach((f) => own.add(f));
      }
    }
  }, [records, shared, ready, me, progress.flags, mergeFlags]);

  /* ---------- room management ---------- */
  const setUrl = (c: string | null) => {
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("rum", c);
    else url.searchParams.delete("rum");
    window.history.replaceState(null, "", url);
  };

  const joinRoom = useCallback(
    (raw: string) => {
      const c = normaliseCode(raw);
      if (c.length < 4) return;
      localStorage.setItem(roomKey(caseId), c);
      setUrl(c);
      setCode(c);
    },
    [caseId],
  );

  const createRoom = useCallback(() => {
    const c = newRoomCode();
    pendingLeader.current = true;
    joinRoom(c);
    return c;
  }, [joinRoom]);

  const leaveRoom = useCallback(() => {
    localStorage.removeItem(roomKey(caseId));
    setUrl(null);
    setCode(null);
  }, [caseId]);

  const setMyName = useCallback((name: string) => {
    setMe((prev) => {
      if (!prev) return prev;
      const next = { ...prev, name: name.slice(0, 40) || prev.name };
      localStorage.setItem(ME_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const inviteUrl = useMemo(() => {
    if (!code || typeof window === "undefined") return null;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("rum", code);
    return url.toString();
  }, [code]);

  const value = useMemo<RoomContextValue | null>(
    () =>
      me
        ? { me, setMyName, code, shared, transport: kind, status, statusDetail, peers, records, list, upsert, remove, createRoom, joinRoom, leaveRoom, inviteUrl, setView }
        : null,
    [me, setMyName, code, shared, kind, status, statusDetail, peers, records, list, upsert, remove, createRoom, joinRoom, leaveRoom, inviteUrl],
  );

  if (!value) return null;
  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom() {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error("useRoom must be used inside <RoomProvider>");
  return ctx;
}
