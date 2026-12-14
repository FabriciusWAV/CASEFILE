"use client";

import { normaliseSave } from "@/lib/cloud/merge";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CaseData } from "@/types/case";
import type { ActivityEntry, BoardState, CaseProgress, CaseResult, GameSave, ScoreBreakdown, SubmittedReport } from "@/types/progress";
import { getCase } from "@/data/cases";
import { repository } from "@/lib/persistence/localStorageRepository";
import { emptySave } from "@/lib/persistence/repository";
import { askedFlag, viewedFlag } from "./conditions";
import { computeDiscovered, emptyProgress } from "./progression";
import { hintKey, type HintLevel } from "./hints";
import { reconcileSave } from "./reconcile";

type Action =
  | { type: "hydrate"; save: GameSave }
  | { type: "start"; caseId: string }
  | { type: "view"; caseId: string; itemId: string }
  | { type: "ask"; caseId: string; suspectId: string; questionId: string }
  /** Something found while searching a phone (sets a flag that can unlock new material). */
  | { type: "find"; caseId: string; flag: string; text: string }
  | { type: "toggleRelevant"; caseId: string; itemId: string }
  | { type: "note"; caseId: string; key: string; text: string }
  | { type: "notebook"; caseId: string; text: string }
  | { type: "board"; caseId: string; board: BoardState; activity?: string }
  | { type: "submit"; caseId: string; report: SubmittedReport; score: ScoreBreakdown; team?: boolean }
  | { type: "tick"; caseId: string; seconds: number }
  | { type: "reset"; caseId: string }
  | { type: "mergeFlags"; caseId: string; flags: string[]; from: string }
  | { type: "activity"; caseId: string; entry: Omit<ActivityEntry, "at"> }
  | { type: "hint"; caseId: string; hintId: string; level: HintLevel };

const MAX_ACTIVITY = 150;

function now() {
  return new Date().toISOString();
}

function withActivity(p: CaseProgress, entries: Omit<ActivityEntry, "at">[]): CaseProgress {
  if (entries.length === 0) return p;
  const at = now();
  return { ...p, activity: [...entries.map((e) => ({ ...e, at })).reverse(), ...p.activity].slice(0, MAX_ACTIVITY) };
}

/** Adds flags, recomputes discovered items and logs new unlocks. */
function applyFlags(data: CaseData, p: CaseProgress, newFlags: string[]): CaseProgress {
  const flags = new Set(p.flags);
  newFlags.forEach((f) => flags.add(f));
  const discovered = computeDiscovered(data, flags);
  const before = new Set(p.discovered);
  const fresh = discovered.filter((id) => !before.has(id));
  const next: CaseProgress = { ...p, flags: [...flags], discovered };
  return withActivity(
    next,
    fresh.map((id) => {
      const item = data.items.find((i) => i.id === id)!;
      return { type: "unlock" as const, text: `Nyt materiale tilføjet: ${item.code} ${item.title}` };
    }),
  );
}

function updateCase(state: GameSave, caseId: string, fn: (p: CaseProgress, data: CaseData) => CaseProgress): GameSave {
  const data = getCase(caseId);
  if (!data) return state;
  const current = state.cases[caseId] ?? emptyProgress(caseId);
  const next = fn(current, data);
  if (next === current) return state;
  return { ...state, currentCaseId: caseId, cases: { ...state.cases, [caseId]: { ...next, lastPlayedAt: now() } } };
}

function reducer(state: GameSave, action: Action): GameSave {
  switch (action.type) {
    case "hydrate":
      return reconcileSave(action.save);
    case "start":
      return updateCase(state, action.caseId, (p, data) => {
        if (p.status !== "not_started") return p;
        const started: CaseProgress = { ...p, status: "active", startedAt: now() };
        const withFlags = applyFlags(data, started, []);
        return withActivity({ ...withFlags, activity: [] }, [
          { type: "start", text: `Efterforskning påbegyndt: ${data.meta.number} — ${data.meta.title}` },
        ]);
      });
    case "view":
      return updateCase(state, action.caseId, (p, data) => {
        if (p.viewed.includes(action.itemId)) return p;
        const item = data.items.find((i) => i.id === action.itemId);
        if (!item) return p;
        let next: CaseProgress = { ...p, viewed: [...p.viewed, action.itemId] };
        next = withActivity(next, [
          { type: item.kind === "document" ? "document" : "evidence", text: `Åbnede ${item.code} ${item.title}` },
        ]);
        return applyFlags(data, next, [viewedFlag(action.itemId)]);
      });
    case "ask":
      return updateCase(state, action.caseId, (p, data) => {
        if (p.askedQuestions.includes(action.questionId)) return p;
        const inter = data.interrogations.find((i) => i.suspectId === action.suspectId);
        const q = inter?.questions.find((x) => x.id === action.questionId);
        const suspect = data.suspects.find((s) => s.id === action.suspectId);
        if (!q || !suspect) return p;
        let next: CaseProgress = { ...p, askedQuestions: [...p.askedQuestions, q.id] };
        next = withActivity(next, [{ type: "interrogation", text: `Afhøring af ${suspect.name}: »${q.text}«` }]);
        return applyFlags(data, next, [askedFlag(q.id), ...(q.setsFlags ?? [])]);
      });
    case "find":
      return updateCase(state, action.caseId, (p, data) => {
        if (p.flags.includes(action.flag)) return p;
        return applyFlags(data, withActivity(p, [{ type: "evidence", text: action.text }]), [action.flag]);
      });
    case "toggleRelevant":
      return updateCase(state, action.caseId, (p) => {
        const on = p.relevant.includes(action.itemId);
        return { ...p, relevant: on ? p.relevant.filter((x) => x !== action.itemId) : [...p.relevant, action.itemId] };
      });
    case "note":
      return updateCase(state, action.caseId, (p) => {
        const notes = { ...p.notes };
        if (action.text.trim() === "") delete notes[action.key];
        else notes[action.key] = action.text;
        return { ...p, notes };
      });
    case "notebook":
      return updateCase(state, action.caseId, (p) => ({ ...p, notebook: action.text }));
    case "board":
      return updateCase(state, action.caseId, (p) => {
        const next = { ...p, board: action.board };
        return action.activity ? withActivity(next, [{ type: "board", text: action.activity }]) : next;
      });
    case "submit": {
      const before = state.cases[action.caseId];
      if (before?.report) return state;
      const result: CaseResult = {
        caseId: action.caseId,
        submittedAt: action.report.submittedAt,
        total: action.score.total,
        solved: action.score.solved,
        rank: action.score.rank,
        playSeconds: before?.playSeconds ?? 0,
        hintsUsed: action.score.hints?.used ?? 0,
        team: Boolean(action.team),
      };
      const withHistory = { ...state, history: [...(state.history ?? []), result] };
      return updateCase(withHistory, action.caseId, (p, data) =>
        withActivity({ ...p, status: "closed", report: action.report, score: action.score }, [
          {
            type: "report",
            text: `Slutrapport indsendt — ${data.meta.number}: ${action.score.solved ? "opklaret" : "ikke opklaret"} (${action.score.total} point)`,
          },
        ]),
      );
    }
    case "tick":
      return updateCase(state, action.caseId, (p) =>
        p.status === "active" ? { ...p, playSeconds: p.playSeconds + action.seconds } : p,
      );
    case "mergeFlags":
      // Team play: discoveries shared by other investigators in the same room.
      return updateCase(state, action.caseId, (p, data) => {
        const fresh = action.flags.filter((f) => !p.flags.includes(f));
        if (fresh.length === 0) return p;
        const next = withActivity(p, [{ type: "unlock", text: `${action.from} delte ${fresh.length} nye fund med holdet` }]);
        return applyFlags(data, next, fresh);
      });
    case "activity":
      return updateCase(state, action.caseId, (p) => withActivity(p, [action.entry]));
    case "hint":
      return updateCase(state, action.caseId, (p, data) => {
        // Hints are frozen once the report is in; they would no longer affect anything.
        if (p.report) return p;
        const key = hintKey(action.hintId, action.level);
        const used = p.hints ?? [];
        if (used.includes(key)) return p;
        const hint = data.hints.find((h) => h.id === action.hintId);
        if (!hint) return p;
        const next = { ...p, hints: [...used, key] };
        return withActivity(next, [
          { type: "hint", text: action.level === 2 ? `Konkret hint brugt: ${hint.title}` : `Puf vist: ${hint.title}` },
        ]);
      });
    case "reset": {
      const cases = { ...state.cases };
      delete cases[action.caseId];
      return { ...state, cases, resets: { ...state.resets, [action.caseId]: now() } };
    }
  }
}

interface GameContextValue {
  ready: boolean;
  save: GameSave;
  dispatch: React.Dispatch<Action>;
  resetAll: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [save, dispatch] = useReducer(reducer, undefined, emptySave);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    repository.load().then((loaded) => {
      if (cancelled) return;
      if (loaded) dispatch({ type: "hydrate", save: normaliseSave(loaded) });
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const latest = useRef(save);
  latest.current = save;

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => void repository.save(save), 250);
  }, [save, ready]);

  // Never lose the last actions when the tab is closed, reloaded or hidden.
  useEffect(() => {
    if (!ready) return;
    const flush = () => void repository.save(latest.current);
    const onVisibility = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready]);

  const resetAll = useCallback(() => {
    void repository.clear();
    dispatch({ type: "hydrate", save: emptySave() });
  }, []);

  const value = useMemo(() => ({ ready, save, dispatch, resetAll }), [ready, save, resetAll]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}

/** Convenience hook bound to a single case. */
export function useCase(caseId: string) {
  const { save, dispatch, ready } = useGame();
  const data = getCase(caseId);
  const progress = save.cases[caseId] ?? emptyProgress(caseId);
  const flags = useMemo(() => new Set(progress.flags), [progress.flags]);

  const actions = useMemo(
    () => ({
      start: () => dispatch({ type: "start", caseId }),
      view: (itemId: string) => dispatch({ type: "view", caseId, itemId }),
      ask: (suspectId: string, questionId: string) => dispatch({ type: "ask", caseId, suspectId, questionId }),
      find: (flag: string, text: string) => dispatch({ type: "find", caseId, flag, text }),
      toggleRelevant: (itemId: string) => dispatch({ type: "toggleRelevant", caseId, itemId }),
      setNote: (key: string, text: string) => dispatch({ type: "note", caseId, key, text }),
      setNotebook: (text: string) => dispatch({ type: "notebook", caseId, text }),
      setBoard: (board: BoardState, activity?: string) => dispatch({ type: "board", caseId, board, activity }),
      submit: (report: SubmittedReport, score: ScoreBreakdown, team?: boolean) => dispatch({ type: "submit", caseId, report, score, team }),
      tick: (seconds: number) => dispatch({ type: "tick", caseId, seconds }),
      reset: () => dispatch({ type: "reset", caseId }),
      mergeFlags: (flags: string[], from: string) => dispatch({ type: "mergeFlags", caseId, flags, from }),
      logActivity: (entry: Omit<ActivityEntry, "at">) => dispatch({ type: "activity", caseId, entry }),
      revealHint: (hintId: string, level: HintLevel) => dispatch({ type: "hint", caseId, hintId, level }),
    }),
    [dispatch, caseId],
  );

  return { ready, data, progress, flags, ...actions };
}
