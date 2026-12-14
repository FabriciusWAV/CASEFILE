/**
 * Shared investigation ("room") model.
 *
 * Everything players share is a small record keyed by (room, collection, id).
 * Conflicts resolve last-writer-wins per record, so two investigators editing
 * different markers never overwrite each other.
 */
import type { LngLat, MarkerKind } from "@/types/geo";
import type { BoardEdge, BoardNode, SubmittedReport } from "@/types/progress";

export type Collection =
  | "marker" | "locationNote" | "alibiTag" | "alibiNote" | "selection" | "boardNode" | "boardEdge" | "progress"
  | "chat" | "role" | "vote" | "teamReport";

export interface SharedRecord<T = unknown> {
  room: string;
  collection: Collection;
  id: string;
  data: T;
  updatedAt: number;
  author: string;
  authorName: string;
  deleted?: boolean;
}

export interface Investigator {
  id: string;
  name: string;
  color: string;
}

export interface Peer extends Investigator {
  lastSeen: number;
  /** Section the investigator currently looks at, e.g. "map". */
  view?: string;
}

/* ---------------- record payloads ---------------- */

/** A marker an investigator placed: a real place from search, or a map click. */
export interface MarkerData {
  kind: MarkerKind;
  name: string;
  /** Real address from OpenStreetMap, when the marker comes from a search result. */
  address?: string;
  position: LngLat;
  /** "osm" = real place from OpenStreetMap; "pin" = free pin placed on the map. */
  origin: "osm" | "pin";
  osmId?: string;
  category?: string;
  note: string;
  /** Case items / suspects the investigator links to this place. */
  links: string[];
}

/** An investigator's reading of one documented observation. Never automatic. */
export interface AlibiTagData {
  observationId: string;
  suspectId: string;
  stance: "supports" | "contradicts" | "unclear";
}

/** Free-text alibi observation an investigator adds. */
export interface AlibiNoteData {
  suspectId: string;
  locationRef?: string; // case location id or marker id
  at?: string; // HH:MM
  text: string;
}

/** Shared note on a fictional case location (one per investigator). */
export interface LocationNoteData {
  locationId: string;
  text: string;
}

/** Currently highlighted location per investigator (shown to others). */
export interface SelectionData {
  ref: string;
  label: string;
  position: LngLat;
}

export interface ProgressData {
  flags: string[];
  discovered: number;
}

export type BoardNodeData = BoardNode;
export type BoardEdgeData = BoardEdge;

/* ---------------- team play ---------------- */

/** What a chat message or comment is about. Comments are chat messages with a ref. */
export interface ChatRef {
  kind: "location" | "marker" | "node" | "item";
  id: string;
  label: string;
}

export interface ChatData {
  text: string;
  ref?: ChatRef;
}

/** Record "role"/"leader": who leads the team. The leader hands in the team report. */
export interface LeaderData {
  investigatorId: string;
  name: string;
}

/** One vote per investigator (record id = investigator id). */
export interface VoteData {
  culpritId: string;
  motiveId?: string;
  methodId?: string;
  decisiveItemId?: string;
  supportingItemIds?: string[];
  answers?: Record<string, string>;
}

/** Record "teamReport"/"final": the report the leader handed in for the whole team. */
export interface TeamReportData {
  report: SubmittedReport;
  submittedBy: string;
  votes: number;
}
