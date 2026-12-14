import type { CaseData } from "@/types/case";

export interface PlayEventRow {
  created_at: string;
  session_id: string;
  case_id: string;
  kind: "start" | "stage" | "hint" | "submit" | "difficulty";
  stage: string | null;
  stage_index: number | null;
  hint_level: number | null;
  score: number | null;
  solved: boolean | null;
  play_seconds: number | null;
  hints_used: number | null;
  rating: number | null;
  team: boolean | null;
  app_version: string | null;
}

/** A player who has had no activity for this long is counted as having stopped where they were. */
export const IDLE_MS = 30 * 60 * 1000;

export interface StageRow {
  index: number;
  id: string;
  title: string;
  /** Players who got at least this far. */
  reached: number;
  /** Players whose last known position is this step and who have been idle for a while. */
  stopped: number;
  /** Players at this step right now (recent activity). */
  playing: number;
  nudges: number;
  concrete: number;
  /** Median active play time (seconds) at which players reached this step. */
  medianSecondsAt: number | null;
  /** Median active play time (seconds) spent on this step, for players who moved on (or submitted). */
  medianSecondsSpent: number | null;
}

export interface CaseStats {
  caseId: string;
  players: number;
  submitted: number;
  solved: number;
  avgScore: number | null;
  medianSeconds: number | null;
  /** Median play time of submitted reports that solved / did not solve the case. */
  medianSecondsSolved: number | null;
  medianSecondsUnsolved: number | null;
  /** 25th and 75th percentile of the play time of submitted reports. */
  p25Seconds: number | null;
  p75Seconds: number | null;
  /** Median last known play time of players counted as stopped (idle, no report). */
  medianSecondsBeforeStop: number | null;
  avgHints: number | null;
  team: number;
  /** Count per answer 1..5 (For nem … For svær). */
  difficulty: number[];
  difficultyAvg: number | null;
  stages: StageRow[];
}

const median = (xs: number[]) => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
/** Percentile (0..1) with linear interpolation between the closest ranks. */
const percentile = (xs: number[], q: number) => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return Math.round(s[lo] + (s[hi] - s[lo]) * (pos - lo));
};
const hasSeconds = (e: PlayEventRow | undefined): e is PlayEventRow & { play_seconds: number } =>
  e != null && typeof e.play_seconds === "number" && Number.isFinite(e.play_seconds);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function caseStats(data: CaseData, events: PlayEventRow[], now = Date.now()): CaseStats {
  const mine = events.filter((e) => e.case_id === data.meta.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const bySession = new Map<string, PlayEventRow[]>();
  for (const e of mine) {
    const list = bySession.get(e.session_id) ?? [];
    list.push(e);
    bySession.set(e.session_id, list);
  }

  const finalIndex = data.hints.length + 1;
  const stages: StageRow[] = [
    ...data.hints.map((h, i) => ({ index: i + 1, id: h.id, title: h.title, reached: 0, stopped: 0, playing: 0, nudges: 0, concrete: 0, medianSecondsAt: null, medianSecondsSpent: null })),
    { index: finalIndex, id: "klar-til-rapport", title: "Alle trin klaret – mangler at aflevere rapporten", reached: 0, stopped: 0, playing: 0, nudges: 0, concrete: 0, medianSecondsAt: null, medianSecondsSpent: null },
  ];
  // Per step: the play times at which sessions reached it, and how long they then spent on it.
  const secondsAt = new Map<number, number[]>(stages.map((s) => [s.index, []]));
  const secondsSpent = new Map<number, number[]>(stages.map((s) => [s.index, []]));
  const beforeStop: number[] = [];
  const submits: PlayEventRow[] = [];
  const ratings: number[] = [];

  for (const list of bySession.values()) {
    const lastRating = [...list].reverse().find((e) => e.kind === "difficulty" && e.rating);
    if (lastRating?.rating) ratings.push(lastRating.rating);

    // Only the latest attempt counts for the position (a restart begins with a new "start").
    const startAt = list.map((e, i) => (e.kind === "start" ? i : -1)).filter((i) => i >= 0).pop() ?? 0;
    const attempt = list.slice(startAt);
    const submit = [...list].reverse().find((e) => e.kind === "submit");
    if (submit) submits.push(submit);
    const done = attempt.some((e) => e.kind === "submit");
    const attemptSubmit = [...attempt].reverse().find((e) => e.kind === "submit");

    // Play time when each step was first reached in this attempt (events without a time are skipped).
    const reachedAt = new Map<number, number>();
    for (const e of attempt) {
      if (e.kind === "stage" && e.stage_index && hasSeconds(e) && !reachedAt.has(e.stage_index)) reachedAt.set(e.stage_index, e.play_seconds);
    }
    const startEvent = attempt[0]?.kind === "start" ? attempt[0] : undefined;
    if (!reachedAt.has(1) && hasSeconds(startEvent)) reachedAt.set(1, startEvent.play_seconds);
    // A report at 0 s comes from a version without the play clock: no usable time.
    const submitSeconds = hasSeconds(attemptSubmit) && attemptSubmit.play_seconds > 0 ? attemptSubmit.play_seconds : null;
    // All steps done but no "klar-til-rapport" event seen (e.g. the last steps and the report in one burst).
    const finalFromSubmit = !reachedAt.has(finalIndex) && submitSeconds != null;
    if (finalFromSubmit) reachedAt.set(finalIndex, submitSeconds);
    for (const [index, at] of reachedAt) {
      secondsAt.get(index)?.push(at);
      if (index === finalIndex && finalFromSubmit) continue; // reached and left at the same moment: no time on the step
      // Moved on: the first later step reached (or the report), whichever came first.
      const next = [...reachedAt].filter(([i]) => i > index).map(([, t]) => t);
      if (submitSeconds != null) next.push(submitSeconds);
      if (next.length === 0) continue;
      const spent = Math.min(...next) - at;
      if (spent >= 0) secondsSpent.get(index)?.push(spent);
    }

    for (const e of attempt) {
      if (e.kind !== "hint") continue;
      const row = stages.find((s) => s.id === e.stage);
      if (!row) continue;
      if (e.hint_level === 2) row.concrete++;
      else row.nudges++;
    }

    const lastStage = [...attempt].reverse().find((e) => e.kind === "stage" && e.stage_index);
    const maxIndex = done ? finalIndex : Math.max(1, ...attempt.filter((e) => e.kind === "stage").map((e) => e.stage_index ?? 1));
    stages.forEach((s) => s.index <= maxIndex && s.reached++);
    if (!done) {
      const current = stages.find((s) => s.index === (lastStage?.stage_index ?? 1));
      const lastAt = Date.parse(attempt[attempt.length - 1]?.created_at ?? list[list.length - 1].created_at);
      if (current) {
        if (now - lastAt > IDLE_MS) {
          current.stopped++;
          const lastTimed = [...attempt].reverse().find(hasSeconds);
          if (lastTimed) beforeStop.push(lastTimed.play_seconds);
        } else current.playing++;
      }
    }
  }

  for (const s of stages) {
    s.medianSecondsAt = median(secondsAt.get(s.index) ?? []);
    s.medianSecondsSpent = median(secondsSpent.get(s.index) ?? []);
  }
  // Completion times: a time of 0 means the report came from a version without the play clock.
  const submitSeconds = (list: PlayEventRow[]) => list.map((s) => s.play_seconds ?? 0).filter((x) => x > 0);
  const allTimes = submitSeconds(submits);

  const difficulty = [0, 0, 0, 0, 0];
  ratings.forEach((r) => difficulty[r - 1]++);
  return {
    caseId: data.meta.id,
    players: bySession.size,
    submitted: submits.length,
    solved: submits.filter((s) => s.solved).length,
    avgScore: avg(submits.map((s) => s.score ?? 0)),
    medianSeconds: median(allTimes),
    medianSecondsSolved: median(submitSeconds(submits.filter((s) => s.solved))),
    medianSecondsUnsolved: median(submitSeconds(submits.filter((s) => s.solved === false))),
    p25Seconds: percentile(allTimes, 0.25),
    p75Seconds: percentile(allTimes, 0.75),
    medianSecondsBeforeStop: median(beforeStop),
    avgHints: avg(submits.map((s) => s.hints_used ?? 0)),
    team: submits.filter((s) => s.team).length,
    difficulty,
    difficultyAvg: avg(ratings),
    stages,
  };
}

export function difficultyVerdict(avgRating: number | null): string {
  if (avgRating == null) return "Ingen svar endnu";
  if (avgRating < 1.8) return "For nem";
  if (avgRating < 2.6) return "Lidt for nem";
  if (avgRating <= 3.4) return "Passende";
  if (avgRating <= 4.2) return "Lidt for svær";
  return "For svær";
}
