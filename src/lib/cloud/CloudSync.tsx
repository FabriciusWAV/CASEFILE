"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/lib/game/store";
import type { GameSave } from "@/types/progress";
import { useAuth } from "./AuthProvider";
import { getCloud } from "./client";
import { caseTime, mergeSave, toResultRow, type CloudCaseRow, type CloudResultRow } from "./merge";

export type SyncState = "off" | "syncing" | "synced" | "error";

interface SyncValue {
  state: SyncState;
  lastSync: number | null;
  error?: string;
  syncNow: () => void;
  /** Upload pending changes now (before signing out). */
  flush: () => Promise<void>;
}

const SyncContext = createContext<SyncValue>({ state: "off", lastSync: null, syncNow: () => {}, flush: async () => {} });

const PUSH_EVERY = 15000; // at most one upload per 15 s while playing
const PULL_EVERY = 30000; // re-read the cloud at most every 30 s (on focus)
const ME_KEY = "casefile.investigator";

/**
 * Keeps the local save and the player's cloud copy in step while signed in.
 * Per case the newer copy wins; finished-case results are only ever added.
 */
export function CloudSync({ children }: { children: React.ReactNode }) {
  const { account } = useAuth();
  const { save, ready, dispatch } = useGame();
  const [state, setState] = useState<SyncState>("off");
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [error, setError] = useState<string>();

  const latest = useRef<GameSave>(save);
  latest.current = save;
  /** Per case: the change time the cloud holds (after our last pull or push). */
  const cloudTimes = useRef(new Map<string, number>());
  const cloudResults = useRef(new Set<string>());
  const pulled = useRef(false);
  const busy = useRef(false);
  const lastPush = useRef(0);
  const lastPull = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userId = account?.id ?? null;

  const fail = (e: unknown) => {
    setState("error");
    setError(e instanceof Error ? e.message : String(e));
  };

  const push = useCallback(async () => {
    if (!userId || !pulled.current || busy.current) return;
    const s = latest.current;
    const ids = new Set([...Object.keys(s.cases), ...Object.keys(s.resets ?? {})]);
    const dirty = [...ids].filter((id) => caseTime(s, id) > (cloudTimes.current.get(id) ?? 0));
    const results = (s.history ?? []).filter((h) => !cloudResults.current.has(`${h.caseId}|${Date.parse(h.submittedAt)}`));
    if (!dirty.length && !results.length) return;
    busy.current = true;
    setState("syncing");
    try {
      const sb = await getCloud();
      for (const id of dirty) {
        const t = caseTime(s, id);
        const { error: e } = await sb.rpc("save_case_progress", { p_case_id: id, p_progress: s.cases[id] ?? null, p_updated_at: t });
        if (e) throw e;
        cloudTimes.current.set(id, t);
      }
      if (results.length) {
        const { error: e } = await sb
          .from("case_results")
          .upsert(results.map((r) => ({ ...toResultRow(r), user_id: userId })), { onConflict: "user_id,case_id,submitted_at", ignoreDuplicates: true });
        if (e) throw e;
        results.forEach((r) => cloudResults.current.add(`${r.caseId}|${Date.parse(r.submittedAt)}`));
      }
      lastPush.current = Date.now();
      setLastSync(Date.now());
      setState("synced");
      setError(undefined);
    } catch (e) {
      fail(e);
    } finally {
      busy.current = false;
    }
  }, [userId]);

  const pull = useCallback(async () => {
    if (!userId || busy.current) return;
    busy.current = true;
    setState("syncing");
    try {
      const sb = await getCloud();
      const [rows, results] = await Promise.all([
        sb.from("case_progress").select("case_id, progress, updated_at"),
        sb.from("case_results").select("case_id, submitted_at, total, solved, rank, play_seconds, hints_used, team"),
      ]);
      if (rows.error) throw rows.error;
      if (results.error) throw results.error;
      const caseRows = (rows.data ?? []).map((r) => ({ ...r, updated_at: Number(r.updated_at) })) as CloudCaseRow[];
      const resultRows = (results.data ?? []) as CloudResultRow[];
      caseRows.forEach((r) => cloudTimes.current.set(r.case_id, r.updated_at));
      resultRows.forEach((r) => cloudResults.current.add(`${r.case_id}|${Date.parse(r.submitted_at)}`));
      const merged = mergeSave(latest.current, caseRows, resultRows);
      if (merged.changed) {
        latest.current = merged.save;
        dispatch({ type: "hydrate", save: merged.save });
      }
      pulled.current = true;
      lastPull.current = Date.now();
      setLastSync(Date.now());
      setState("synced");
      setError(undefined);
    } catch (e) {
      fail(e);
    } finally {
      busy.current = false;
    }
  }, [userId, dispatch]);

  // Sign-in: fetch the cloud copy, merge, upload what the cloud is missing.
  useEffect(() => {
    cloudTimes.current = new Map();
    cloudResults.current = new Set();
    pulled.current = false;
    if (!userId || !ready) {
      setState("off");
      return;
    }
    void pull().then(push);
  }, [userId, ready, pull, push]);

  // Use the account name in shared rooms, unless the player already chose one there.
  useEffect(() => {
    if (!account?.name) return;
    try {
      const me = JSON.parse(localStorage.getItem(ME_KEY) ?? "null");
      if (me && /^Efterforsker \d+$/.test(me.name)) localStorage.setItem(ME_KEY, JSON.stringify({ ...me, name: account.name }));
    } catch {
      /* ignore */
    }
  }, [account?.name]);

  // Upload changes, at most every PUSH_EVERY ms.
  useEffect(() => {
    if (!userId || !pulled.current) return;
    if (timer.current) return;
    const wait = Math.max(500, PUSH_EVERY - (Date.now() - lastPush.current));
    timer.current = setTimeout(() => {
      timer.current = null;
      void push();
    }, wait);
  }, [save, userId, push]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  // Leaving or hiding the tab: upload now. Coming back: look for progress from other devices.
  useEffect(() => {
    if (!userId) return;
    const onVis = () => {
      if (document.visibilityState === "hidden") void push();
      else if (Date.now() - lastPull.current > PULL_EVERY) void pull().then(push);
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", push);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", push);
    };
  }, [userId, push, pull]);

  const syncNow = useCallback(() => void pull().then(push), [pull, push]);
  const value = useMemo(() => ({ state, lastSync, error, syncNow, flush: push }), [state, lastSync, error, syncNow, push]);
  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export const useSync = () => useContext(SyncContext);
