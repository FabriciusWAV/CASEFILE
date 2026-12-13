/**
 * Shared investigation ("room") model.
 *
 * Everything players share is a small record keyed by (room, collection, id).
 * Conflicts resolve last-writer-wins per record, so two investigators editing
 * different markers never overwrite each other.
 */
import type { LngLat, MarkerKind } from "@/types/geo";
import type { BoardEdge, BoardNode } from "@/types/progress";

export type Collection = "marker" | "locationNote" | "alibiTag" | "alibiNote" | "selection" | "boardNode" | "boardEdge" | "progress";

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
