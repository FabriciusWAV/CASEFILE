/**
 * Realtime transports for shared rooms.
 *  - SupabaseTransport: `room_records` via RPC + Realtime Broadcast/Presence.
 *  - LocalTransport:    BroadcastChannel + localStorage. Works with no backend, syncs
 *                       between tabs/windows of the same browser (solo play and offline).
 */
import type { Peer, SharedRecord } from "./types";

export interface TransportHandlers {
  onRecord: (r: SharedRecord) => void;
  onPeers: (peers: Peer[]) => void;
  onStatus: (s: "connecting" | "live" | "offline" | "error", detail?: string) => void;
}

export interface RoomTransport {
  readonly kind: "local" | "supabase";
  connect(room: string, me: Peer, h: TransportHandlers): Promise<SharedRecord[]>;
  publish(r: SharedRecord): Promise<void>;
  updatePresence(me: Peer): void;
  disconnect(): void;
}

export const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** Last-writer-wins: does `incoming` replace `current`? */
export function newer(incoming: SharedRecord, current?: SharedRecord) {
  if (!current) return true;
  if (incoming.updatedAt !== current.updatedAt) return incoming.updatedAt > current.updatedAt;
  return incoming.author > current.author;
}

/* ================================================================ */

const storeKey = (room: string) => `casefile.room.${room}`;
const PEER_TTL = 15000;

export class LocalTransport implements RoomTransport {
  readonly kind = "local" as const;
  private ch?: BroadcastChannel;
  private room = "";
  private me?: Peer;
  private peers = new Map<string, Peer>();
  private timer?: ReturnType<typeof setInterval>;
  private h?: TransportHandlers;

  async connect(room: string, me: Peer, h: TransportHandlers) {
    this.room = room;
    this.me = me;
    this.h = h;
    let records: SharedRecord[] = [];
    try {
      records = JSON.parse(localStorage.getItem(storeKey(room)) ?? "[]");
    } catch {
      records = [];
    }
    if (typeof BroadcastChannel !== "undefined") {
      this.ch = new BroadcastChannel(`casefile-room:${room}`);
      this.ch.onmessage = (ev) => {
        const m = ev.data as { t: "rec"; r: SharedRecord } | { t: "hello" | "here" | "bye"; p: Peer };
        if (m.t === "rec") h.onRecord(m.r);
        else if (m.t === "bye") {
          this.peers.delete(m.p.id);
          this.emitPeers();
        } else {
          this.peers.set(m.p.id, { ...m.p, lastSeen: Date.now() });
          this.emitPeers();
          if (m.t === "hello") this.ch?.postMessage({ t: "here", p: this.me });
        }
      };
      this.ch.postMessage({ t: "hello", p: me });
      this.timer = setInterval(() => {
        this.ch?.postMessage({ t: "here", p: this.me });
        this.emitPeers();
      }, 5000);
    }
    h.onStatus("live", "local");
    return records;
  }

  private emitPeers() {
    const now = Date.now();
    for (const [id, p] of this.peers) if (now - p.lastSeen > PEER_TTL) this.peers.delete(id);
    this.h?.onPeers([...this.peers.values()]);
  }

  async publish(r: SharedRecord) {
    try {
      const all: SharedRecord[] = JSON.parse(localStorage.getItem(storeKey(this.room)) ?? "[]");
      const i = all.findIndex((x) => x.collection === r.collection && x.id === r.id);
      if (i >= 0) {
        if (newer(r, all[i])) all[i] = r;
      } else all.push(r);
      localStorage.setItem(storeKey(this.room), JSON.stringify(all));
    } catch {
      /* storage full or disabled: still broadcast */
    }
    this.ch?.postMessage({ t: "rec", r });
  }

  updatePresence(me: Peer) {
    this.me = me;
    this.ch?.postMessage({ t: "here", p: me });
  }

  disconnect() {
    if (this.me) this.ch?.postMessage({ t: "bye", p: this.me });
    if (this.timer) clearInterval(this.timer);
    this.ch?.close();
    this.peers.clear();
  }
}

/* ================================================================ */

interface Row {
  room: string;
  collection: string;
  id: string;
  data: unknown;
  updated_at: number;
  author: string;
  author_name: string;
  deleted: boolean;
}

const fromRow = (r: Row): SharedRecord => ({
  room: r.room,
  collection: r.collection as SharedRecord["collection"],
  id: r.id,
  data: r.data,
  updatedAt: Number(r.updated_at),
  author: r.author,
  authorName: r.author_name,
  deleted: r.deleted,
});

export class SupabaseTransport implements RoomTransport {
  readonly kind = "supabase" as const;
  private client: import("@supabase/supabase-js").SupabaseClient | null = null;
  private channel: import("@supabase/supabase-js").RealtimeChannel | null = null;
  private me: Peer | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;

  /**
   * Records are read and written through security-definer RPCs (the table itself is
   * closed to API roles), and changes are fanned out on a Realtime Broadcast channel
   * named after the secret room code. Presence on the same channel lists investigators.
   */
  async connect(room: string, me: Peer, h: TransportHandlers) {
    h.onStatus("connecting");
    const { createClient } = await import("@supabase/supabase-js");
    this.client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 20 } },
    });
    const { data, error } = await this.client.rpc("get_room_records", { p_room: room });
    if (error) {
      h.onStatus("error", error.message);
      throw new Error(error.message);
    }
    this.channel = this.client
      .channel(`casefile:${room}`, { config: { broadcast: { self: false }, presence: { key: me.id } } })
      .on("broadcast", { event: "rec" }, ({ payload }) => h.onRecord(payload as SharedRecord))
      .on("presence", { event: "sync" }, () => {
        const state = this.channel!.presenceState<Peer>();
        const peers = Object.values(state)
          .map((list) => list[list.length - 1])
          .filter((p) => p && p.id !== me.id)
          .map((p) => ({ id: p.id, name: p.name, color: p.color, view: p.view, lastSeen: Date.now() }));
        h.onPeers(peers);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          h.onStatus("live", "supabase");
          this.me = this.me ?? me;
          void this.channel?.track(this.me);
          // Close the gap between the initial read and the subscription: anything written
          // in between was broadcast before we listened.
          void this.resync(room, h, true);
          // Presence joins are occasionally missed; re-announcing keeps every member's list complete.
          // and a periodic re-read catches any record whose broadcast was missed (last-writer-wins merges it).
          if (!this.heartbeat)
            this.heartbeat = setInterval(() => {
              if (this.me) void this.channel?.track(this.me);
              void this.resync(room, h);
            }, 20000);
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") h.onStatus("error", status);
        else if (status === "CLOSED") h.onStatus("offline");
      });
    return ((data ?? []) as Row[]).map(fromRow);
  }

  private async resync(room: string, h: TransportHandlers, force = false) {
    if (!this.client || (!force && typeof document !== "undefined" && document.visibilityState !== "visible")) return;
    const { data, error } = await this.client.rpc("get_room_records", { p_room: room });
    if (!error) ((data ?? []) as Row[]).forEach((row) => h.onRecord(fromRow(row)));
  }

  async publish(r: SharedRecord) {
    if (!this.client) return;
    const { error } = await this.client.rpc("upsert_room_record", {
      p_room: r.room,
      p_collection: r.collection,
      p_id: r.id,
      p_data: r.data,
      p_updated_at: r.updatedAt,
      p_author: r.author,
      p_author_name: r.authorName,
      p_deleted: Boolean(r.deleted),
    });
    if (error) throw new Error(error.message);
    void this.channel?.send({ type: "broadcast", event: "rec", payload: r });
  }

  updatePresence(me: Peer) {
    this.me = me;
    void this.channel?.track(me);
  }

  disconnect() {
    if (this.heartbeat) clearInterval(this.heartbeat);
    this.heartbeat = null;
    if (this.channel) void this.client?.removeChannel(this.channel);
    this.channel = null;
  }
}
