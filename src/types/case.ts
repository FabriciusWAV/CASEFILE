/**
 * Core content types for a CASEFILE case.
 *
 * All story content lives in structured data files under `src/data/cases/*`.
 * UI components never hardcode story text — they only render these structures.
 *
 * Unlock model: the game keeps a set of string "flags". Content can declare
 * `requires` (all flags must be set) and/or `requiresAny` (at least one).
 * Flags are set automatically (`viewed:<itemId>`, `asked:<questionId>`) and
 * explicitly by interrogation answers (`setsFlags`).
 */

import type { CaseGeo } from "./geo";

export type Flag = string;

export interface Condition {
  /** Every flag must be present. */
  requires?: Flag[];
  /** At least one flag must be present. */
  requiresAny?: Flag[];
}

export type SceneId =
  | "cover"
  | "study"
  | "terrace"
  | "safe"
  | "glasses"
  | "shoeprint"
  | "shelf"
  | "bureau"
  | "anpr-north"
  | "anpr-south"
  | "gala-2148"
  | "gala-2321"
  | "smartwatch"
  | "alarmpanel"
  | "valet"
  | "printer";

export type PortraitId = "henrik" | "camilla" | "mikkel" | "jonas" | "sofie";

/* ------------------------------------------------------------------ */
/* Document content blocks                                             */
/* ------------------------------------------------------------------ */

export type DocBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "fields"; rows: [string, string][] }
  | {
      type: "table";
      columns: string[];
      rows: string[][];
      /** Row indexes rendered with emphasis (as in the original printout). */
      emphasis?: number[];
      caption?: string;
    }
  | { type: "quote"; text: string; by?: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "image"; scene: SceneId; caption?: string; stamp?: string }
  | {
      type: "email";
      from: string;
      to: string;
      cc?: string;
      date: string;
      subject: string;
      body: string[];
      meta?: string[];
    }
  | {
      type: "sms";
      device: string;
      contact: string;
      messages: { dir: "in" | "out"; time: string; text: string; status?: string }[];
    }
  | {
      type: "receipt";
      merchant: string;
      sub?: string[];
      lines: [string, string][];
      total?: [string, string];
      footer?: string[];
    }
  | {
      type: "chart";
      title: string;
      unit: string;
      points: { t: string; v: number | null }[];
      note?: string;
    }
  | { type: "signature"; name: string; role: string; date?: string }
  | { type: "redacted"; label: string };

/* ------------------------------------------------------------------ */
/* Case file items (evidence + documents)                              */
/* ------------------------------------------------------------------ */

export type ItemKind = "evidence" | "document";

export type EvidenceCategory =
  | "Gerningsstedsfoto"
  | "Teknisk spor"
  | "Digitalt spor"
  | "Telefondata"
  | "Overvågning"
  | "Økonomi"
  | "Personligt dokument"
  | "Vidneudsagn"
  | "Rapport"
  | "Registerudtræk";

export interface CaseItem extends Condition {
  id: string;
  /** Display code, e.g. "E-07" or "D-02". */
  code: string;
  kind: ItemKind;
  title: string;
  category: EvidenceCategory;
  /** Date/time the item refers to (display string). */
  datetime: string;
  location?: string;
  /** Who collected / issued the item. */
  source: string;
  /** Short neutral description (shown in lists). */
  summary: string;
  /** Technician / officer observations. Factual, never the solution. */
  observations: string[];
  /** The "original" — rendered as a document or image. */
  content: DocBlock[];
  thumbnail?: SceneId;
  linkedSuspects: string[];
  /** Set to true for items available from the start (no conditions). */
  classification?: "Fortroligt" | "Tjenstligt" | "Internt";
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

export interface RevealableFact extends Condition {
  text: string;
  /** Optional item ids that support this fact. */
  sources?: string[];
}

export interface Suspect {
  id: string;
  name: string;
  age: number;
  portrait: PortraitId;
  role: string;
  relation: string;
  personal: [string, string][];
  background: string[];
  motive: string;
  /** The alibi as the suspect presents it in the first interview. */
  statedAlibi: string;
  /** Facts that become visible on the profile as the investigation progresses. */
  findings: RevealableFact[];
  /** Contradictions between statements and evidence, revealed when discovered. */
  contradictions: RevealableFact[];
  linkedItems: string[];
}

export interface Victim {
  name: string;
  age: number;
  portrait: PortraitId;
  personal: [string, string][];
  background: string[];
  lastKnown: string[];
  causeOfDeath: string;
  foundBy: string;
  linkedItems: string[];
}

/* ------------------------------------------------------------------ */
/* Interrogations                                                      */
/* ------------------------------------------------------------------ */

export type QuestionCategory = "Baggrund" | "Alibi" | "Relation" | "Beviser" | "Konfrontation";

export interface AnswerLine {
  /** `suspect` = spoken, `note` = interviewer's observation (body language etc). */
  by: "suspect" | "note" | "detective";
  text: string;
}

export interface Question extends Condition {
  id: string;
  text: string;
  category: QuestionCategory;
  answer: AnswerLine[];
  setsFlags?: Flag[];
  /** Short line shown after the answer when it unlocks something. */
  leadNote?: string;
}

export interface Interrogation {
  suspectId: string;
  room: string;
  intro: string;
  questions: Question[];
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

export type TimelineCategory =
  | "Offer"
  | "Bevægelse"
  | "Kommunikation"
  | "Overvågning"
  | "Teknik"
  | "Fund";

export interface TimelineEvent extends Condition {
  id: string;
  /** ISO-like sortable key, e.g. "2026-11-06T22:21". */
  at: string;
  title: string;
  detail: string;
  category: TimelineCategory;
  /** `verified` = backed by evidence, `claim` = a suspect's own statement. */
  kind: "verified" | "claim";
  people: string[];
  sources: string[];
}

/* ------------------------------------------------------------------ */
/* Final report                                                        */
/* ------------------------------------------------------------------ */

export interface ReportOption {
  id: string;
  label: string;
}

export interface ReportForm {
  motives: ReportOption[];
  methods: ReportOption[];
  maxSupportingEvidence: number;
}

export interface CaseSolution {
  culpritId: string;
  motiveId: string;
  methodId: string;
  /** Any of these counts as "the decisive documentation". */
  decisiveItemIds: string[];
  /** Items that, together, prove the case. Used for scoring + "overlooked clues". */
  keyItemIds: string[];
  /** Short explanation per key item, shown on the debrief. */
  keyItemNotes: Record<string, string>;
  headline: string;
  summary: string[];
  reconstruction: { time: string; text: string }[];
  /** Why each innocent suspect was not the killer. */
  cleared: Record<string, string>;
  twist: string;
}

/* ------------------------------------------------------------------ */
/* Case                                                                */
/* ------------------------------------------------------------------ */

export interface CaseMeta {
  id: string;
  number: string;
  title: string;
  crimeType: string;
  date: string;
  location: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  difficultyLabel: string;
  cover: SceneId;
  tagline: string;
  estimatedTime: string;
}

export interface CaseOverview {
  briefing: string[];
  briefingFrom: string;
  objectives: string[];
  keyFacts: [string, string][];
}

export interface CrimeScene {
  address: string;
  description: string[];
  zones: { id: string; name: string; description: string; items: string[]; markers?: string[] }[];
}

/** A step-by-step hint that follows the intended path through the case. */
export interface CaseHint {
  id: string;
  title: string;
  /** Shown only once this is met (omit for always). */
  when?: Condition;
  /** Counts as solved once this is met; the next hint then takes over. Omit for the final hint. */
  done?: Condition;
  /** Level 1: a free nudge in the right direction. */
  nudge: string;
  /** Level 2: concrete instructions. Costs points. */
  concrete: string;
}

export interface CaseData {
  meta: CaseMeta;
  overview: CaseOverview;
  victim: Victim;
  scene: CrimeScene;
  suspects: Suspect[];
  items: CaseItem[];
  interrogations: Interrogation[];
  timeline: TimelineEvent[];
  report: ReportForm;
  /** Real-world geography of the case (fictional locations on real coordinates). */
  geo: CaseGeo;
  /** Ordered hints; the first unsolved one is offered to the player. */
  hints: CaseHint[];
  /** Loaded lazily, only after a report has been submitted. */
  loadSolution: () => Promise<CaseSolution>;
}
