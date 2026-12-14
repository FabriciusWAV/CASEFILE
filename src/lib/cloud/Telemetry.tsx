"use client";

import { useCallback, useEffect, useRef } from "react";
import { getCase } from "@/data/cases";
import { useGame } from "@/lib/game/store";
import { hintStep, nextHint } from "@/lib/game/hints";
import type { CaseProgress, CaseResult } from "@/types/progress";
import { sendPlayEvents, telemetryEnabled, type PlayEvent } from "./telemetry";

const SENT_KEY = "casefile.telemetry.sent";

/** What has already been reported per case, so reloads and cloud merges never repeat an event. */
interface Sent {
  startedAt?: string;
  stage?: string;
  hints: string[];
  submittedAt?: string;
}

function readSent(): Record<string, Sent> {
  try {
    const raw = JSON.parse(localStorage.getItem(SENT_KEY) ?? "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

/** Compares a case's progress with what was reported and returns the new events. */
function diff(caseId: string, p: CaseProgress, before: Sent | undefined, sent: Record<string, Sent>, history: CaseResult[]): PlayEvent[] {
  const data = getCase(caseId);
  if (!data || p.status === "not_started" || !p.startedAt) return [];
  const events: PlayEvent[] = [];
  let rec = before;
  if (!rec && p.report) {
    // Finished before statistics existed: remember it, but do not report it after the fact.
    sent[caseId] = { startedAt: p.startedAt, hints: [...(p.hints ?? [])], submittedAt: p.report.submittedAt, stage: "rapport" };
    return [];
  }
  if (!rec || rec.startedAt !== p.startedAt) {
    // A new (or restarted) case. Hints opened before statistics existed are not replayed.
    events.push({ kind: "start", caseId, playSeconds: p.playSeconds });
    rec = { startedAt: p.startedAt, hints: rec ? [] : [...(p.hints ?? [])] };
  }
  const hints = p.hints ?? [];
  for (const key of hints) {
    if (rec.hints.includes(key)) continue;
    const [hintId, level] = key.split(":");
    const step = data.hints.findIndex((h) => h.id === hintId);
    events.push({ kind: "hint", caseId, stage: hintId, stageIndex: step >= 0 ? step + 1 : null, hintLevel: level === "2" ? 2 : 1, playSeconds: p.playSeconds });
  }
  rec = { ...rec, hints: [...hints] };
  if (p.status === "active") {
    const hint = nextHint(data, new Set(p.flags));
    const stage = hint?.id ?? "klar-til-rapport";
    if (stage !== rec.stage) {
      events.push({ kind: "stage", caseId, stage, stageIndex: hint ? hintStep(data, hint) : data.hints.length + 1, playSeconds: p.playSeconds });
      rec = { ...rec, stage };
    }
  }
  if (p.report && p.score && rec.submittedAt !== p.report.submittedAt) {
    events.push({
      kind: "submit",
      caseId,
      score: p.score.total,
      solved: p.score.solved,
      playSeconds: p.playSeconds,
      hintsUsed: hints.length,
      team: history.some((h) => h.caseId === caseId && h.submittedAt === p.report!.submittedAt && h.team),
    });
    rec = { ...rec, submittedAt: p.report.submittedAt, stage: "rapport" };
  }
  sent[caseId] = rec;
  return events;
}

/** Reports anonymous play statistics as the save changes (see `telemetry.ts`). */
export function Telemetry() {
  const { save, ready } = useGame();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(save);
  latest.current = save;

  const report = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const current = latest.current;
    const sent = readSent();
    const events = Object.entries(current.cases).flatMap(([id, p]) => diff(id, p, sent[id], sent, current.history ?? []));
    if (events.length === 0) return;
    try {
      localStorage.setItem(SENT_KEY, JSON.stringify(sent));
    } catch {
      return;
    }
    sendPlayEvents(events);
  }, []);

  useEffect(() => {
    if (!ready || !telemetryEnabled() || timer.current) return;
    // Throttle (the play clock changes the save every few seconds): one check at most every 1.5 s,
    // always on the newest save, so a burst of clicks becomes one request with the stage reached.
    timer.current = setTimeout(report, 1500);
  }, [save, ready, report]);

  // Report what is pending when the tab is hidden or closed.
  useEffect(() => {
    if (!ready || !telemetryEnabled()) return;
    const flush = () => timer.current && report();
    const onVisibility = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [ready, report]);

  return null;
}
