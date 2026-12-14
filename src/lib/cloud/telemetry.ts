import { cloudConfigured } from "./client";
import { APP_VERSION } from "./feedback";

/**
 * Anonymous play statistics for the alpha (table `play_events`, insert-only for players).
 * A random id per browser – never the account, never names, notes or answers – plus where in
 * the case the player is (the case's hint steps), which hints were opened and the final score.
 * Used only to see where players get stuck and whether a case is too easy or too hard.
 */
export type PlayEventKind = "start" | "stage" | "hint" | "submit" | "difficulty";

export interface PlayEvent {
  kind: PlayEventKind;
  caseId: string;
  stage?: string | null;
  stageIndex?: number | null;
  hintLevel?: 1 | 2 | null;
  score?: number | null;
  solved?: boolean | null;
  playSeconds?: number | null;
  hintsUsed?: number | null;
  rating?: number | null;
  team?: boolean | null;
}

const ID_KEY = "casefile.anon-id";
/** Set to "1" to let an automated browser send statistics (end-to-end tests only). */
export const TELEMETRY_TEST_KEY = "casefile.telemetry.test";

function anonId(): string {
  let id = localStorage.getItem(ID_KEY);
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    id = crypto.randomUUID();
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

export function telemetryEnabled(): boolean {
  if (!cloudConfigured || typeof window === "undefined") return false;
  if (process.env.NODE_ENV !== "production") return false;
  try {
    // Automated browsers (tests, crawlers) would only skew the numbers.
    if (navigator.webdriver && localStorage.getItem(TELEMETRY_TEST_KEY) !== "1") return false;
    return true;
  } catch {
    return false;
  }
}

const clamp = (n: number | null | undefined, lo: number, hi: number) =>
  n == null || !Number.isFinite(n) ? null : Math.max(lo, Math.min(hi, Math.round(n)));

export function sendPlayEvents(events: PlayEvent[]): void {
  if (events.length === 0 || !telemetryEnabled()) return;
  let session: string;
  try {
    session = anonId();
  } catch {
    return;
  }
  const rows = events.slice(0, 20).map((e) => ({
    session_id: session,
    case_id: e.caseId.slice(0, 40),
    kind: e.kind,
    stage: e.stage?.slice(0, 60) ?? null,
    stage_index: clamp(e.stageIndex, 0, 999),
    hint_level: e.hintLevel ?? null,
    score: clamp(e.score, 0, 100),
    solved: e.solved ?? null,
    play_seconds: clamp(e.playSeconds, 0, 1_000_000),
    hints_used: clamp(e.hintsUsed, 0, 999),
    rating: clamp(e.rating, 1, 5),
    team: e.team ?? null,
    app_version: APP_VERSION,
  }));
  // A plain request with keepalive, so it survives a page change or a closed tab (and needs no client library).
  fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/play_events`, {
    method: "POST",
    keepalive: true,
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(rows),
  }).catch(() => {
    /* Statistics must never break the game. */
  });
}
