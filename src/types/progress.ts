/** Player progress types. Shape is storage-agnostic (localStorage now, Supabase later). */

export interface BoardNode {
  id: string;
  type: "item" | "suspect" | "victim" | "note" | "theory" | "location" | "event" | "period";
  /** Item, suspect, case-location, marker or timeline-event id for linked node types. */
  refId?: string;
  /** Location nodes: where the place comes from, and a snapshot for display. */
  origin?: "case" | "osm" | "pin";
  subtitle?: string;
  x: number;
  y: number;
  text?: string;
}

export interface BoardEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface BoardState {
  nodes: BoardNode[];
  edges: BoardEdge[];
  viewport: { x: number; y: number; zoom: number };
}

export interface ActivityEntry {
  at: string; // ISO timestamp
  type: "start" | "evidence" | "document" | "interrogation" | "unlock" | "board" | "report" | "note" | "map" | "hint";
  text: string;
}

export interface SubmittedReport {
  culpritId: string;
  motiveId: string;
  methodId: string;
  decisiveItemId: string;
  supportingItemIds: string[];
  /** Answers to the case's extra report questions. */
  answers?: Record<string, string>;
  narrative: string;
  submittedAt: string;
}

export interface ScoreBreakdown {
  culprit: { correct: boolean; points: number; max: number };
  motive: { correct: boolean; points: number; max: number };
  method: { correct: boolean; points: number; max: number };
  decisive: { correct: boolean; points: number; max: number };
  questions?: { id: string; correct: boolean; points: number; max: number }[];
  evidence: { matched: string[]; points: number; max: number };
  /** Share of the case's key items the player opened (older reports: share of all material). */
  thoroughness: { percent: number; points: number; max: number; keyViewed?: number; keyTotal?: number };
  /** Concrete hints revealed before submitting, and the points they cost. */
  hints?: { used: number; points: number };
  total: number;
  solved: boolean;
  rank: string;
  overlooked: string[];
}

export interface CaseProgress {
  caseId: string;
  status: "not_started" | "active" | "closed";
  startedAt?: string;
  lastPlayedAt?: string;
  playSeconds: number;
  flags: string[];
  /** Items that have been unlocked (discovered). */
  discovered: string[];
  /** Items opened at least once. */
  viewed: string[];
  relevant: string[];
  notes: Record<string, string>;
  notebook: string;
  askedQuestions: string[];
  /** Revealed hints as "<hintId>:<level>" (1 = nudge, 2 = concrete). Personal, never shared with the team. */
  hints?: string[];
  board: BoardState;
  report?: SubmittedReport;
  score?: ScoreBreakdown;
  activity: ActivityEntry[];
}

/** One submitted report. Kept when the case is restarted (the overview of closed cases). */
export interface CaseResult {
  caseId: string;
  submittedAt: string;
  total: number;
  solved: boolean;
  rank: string;
  playSeconds: number;
  hintsUsed: number;
  /** Handed in as a team report in a shared room. */
  team: boolean;
}

export interface GameSave {
  version: 1;
  currentCaseId?: string;
  cases: Record<string, CaseProgress>;
  /** When each case was last restarted, so a restart also wins on other devices. */
  resets?: Record<string, string>;
  history?: CaseResult[];
}
