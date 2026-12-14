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
  | "printer"
  // case 002
  | "r-cover"
  | "r-findspot"
  | "r-belongings"
  | "r-splinters"
  | "r-quay"
  | "r-doorcam-2331"
  | "r-doorcam-0052"
  | "r-party"
  | "r-scan"
  | "r-pickup"
  | "r-jetty"
  | "r-carmat"
  // practice case
  | "t-cover"
  | "t-office"
  | "t-staff"
  | "t-party"
  | "t-kiosk-cam"
  | "l-cover"
  | "l-house"
  | "l-cap"
  | "l-group"
  | "l-terrace"
  | "l-bunker-video"
  | "l-bunker";

export type PortraitId = "henrik" | "camilla" | "mikkel" | "jonas" | "sofie" | "jesper" | "maria" | "nikolaj" | "kenneth" | "sara" | "ida" | "mads" | "kasper" | "lene" | "rasmus" | "anders" | "thomas" | "simon" | "emil" | "louise" | "kim";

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
  /** A video clip (public/media/videos/<video>.mp4) with a still as poster. */
  | { type: "video"; video: string; poster: SceneId; caption?: string; stamp?: string; transcript?: string[] }
  /** A seized phone the player can search. Opening a flagged thread, photo or app sets its flag. */
  | { type: "phone"; owner: string; device: string; note?: string; apps: PhoneApps }
  | { type: "redacted"; label: string };

/** Content of a searchable phone. Every app is optional. */
export interface PhoneApps {
  messages?: PhoneThread[];
  photos?: PhoneMedia[];
  calls?: { time: string; contact: string; dir: "in" | "out" | "missed"; duration: string }[];
  health?: PhoneHealth;
  notes?: { title: string; time: string; text: string; flag?: Flag }[];
}

export interface PhoneThread {
  id: string;
  contact: string;
  /** Shown instead of messages when the thread has been deleted on the device. */
  deletedNote?: string;
  /** Set when the player opens the thread. */
  flag?: Flag;
  messages: { dir: "in" | "out"; time: string; text: string; from?: string; status?: string }[];
}

export interface PhoneMedia {
  id: string;
  kind: "photo" | "video";
  scene: SceneId;
  /** Video file id (public/media/videos/<id>.mp4). */
  video?: string;
  time: string;
  caption: string;
  /** File information (time, place, device …) shown under "Info". */
  meta?: [string, string][];
  transcript?: string[];
  /** Set when the player opens the photo or video. */
  flag?: Flag;
}

export interface PhoneHealth {
  title: string;
  unit: string;
  points: { t: string; v: number }[];
  summary: [string, string][];
  flag?: Flag;
}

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
  /** Label for causeOfDeath; defaults to "Dødsårsag" (e.g. "Hvad skete der" in a theft). */
  causeLabel?: string;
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

/** A case-specific extra question in the final report (e.g. where or when it happened). */
export interface ReportQuestion {
  id: string;
  title: string;
  hint?: string;
  /** Short label for summaries, e.g. "Gerningssted". */
  short: string;
  options: ReportOption[];
}

export interface ReportForm {
  motives: ReportOption[];
  methods: ReportOption[];
  maxSupportingEvidence: number;
  /** Section titles, when the defaults ("Hvem begik drabet?" …) do not fit the case. */
  culpritTitle?: string;
  methodTitle?: string;
  /** Extra questions asked after the method. Together they are worth 15 points. */
  questions?: ReportQuestion[];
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
  /** Heading of the reconstruction, e.g. "Rekonstruktion – fredag 6. november". */
  reconstructionTitle: string;
  reconstruction: { time: string; text: string }[];
  /** Correct option per extra report question (ReportForm.questions). */
  answers?: Record<string, string>;
  /** Why each innocent suspect was not the killer. */
  cleared: Record<string, string>;
  twist: string;
}

/* ------------------------------------------------------------------ */
/* Case                                                                */
/* ------------------------------------------------------------------ */

/**
 * What kind of case this is. Used by the case tool (npm run validate:case) to make sure a new case
 * does not repeat the structure of an existing one: cases that share too many traits are rejected.
 */
export interface CaseProfile {
  /** What the police first believe happened, e.g. "indbrud", "ulykke", "selvmord", "forsvinding". */
  initialTheory: string;
  /** How the culprit hides the truth, e.g. "iscenesat indbrud", "falsk livstegn". */
  deception: string;
  /** The culprit's relation to the victim, e.g. "forretningspartner", "hemmelig partner". */
  culpritRelation: string;
  /** Kind of motive, e.g. "økonomisk svindel", "afvisning", "hævn". */
  motiveKind: string;
  /** The kind of evidence that breaks the case, e.g. "alarmlog", "teledata". */
  decisiveKind: string;
  /** How the most obvious suspect relates to the truth, e.g. "uskyldig, lyver", "uskyldig, taler sandt". */
  obviousSuspect: string;
  /** Location and setting, e.g. "villa, Hellerup". */
  setting: string;
}

export interface CaseMeta {
  id: string;
  number: string;
  /** The optional practice case: listed apart, free hints, guided by the coach, not in statistics. */
  tutorial?: boolean;
  /** Police district and journal number shown on documents. */
  police: string;
  journal: string;
  profile: CaseProfile;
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
  /** First line of the "Sådan spiller du" guide: the player's task in this case. */
  task: string;
  /** One line for the suspects page. */
  suspectsIntro: string;
  briefing: string[];
  briefingFrom: string;
  /** Checklist on the case overview. `done` ticks it off: a condition, every suspect interviewed, or the case closed. */
  objectives: { text: string; done?: Condition | "interviews" | "closed" }[];
  keyFacts: [string, string][];
}

/** A simple situation plan of the scene (viewBox 600×380), drawn by the scene page. */
export interface ScenePlan {
  title: string;
  shapes: { x: number; y: number; w: number; h: number; kind: "wall" | "room" | "outdoor" | "water" | "road" | "door"; label?: string }[];
  /** Clickable area per zone id. */
  zones: Record<string, { x: number; y: number; w: number; h: number; dashed?: boolean }>;
  /** Small markers (e.g. where the body lay). */
  points?: { x: number; y: number; label?: string }[];
}

export interface CrimeScene {
  /** Page title, e.g. the address. */
  title: string;
  plan: ScenePlan;
  /** Overview photo shown under the zone details. */
  photo: { scene: SceneId; caption: string };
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
