/**
 * Geographic layer of a case.
 *
 * Two kinds of information are kept strictly apart:
 *  - REAL map data (streets, buildings, businesses) comes live from OpenStreetMap
 *    services and is never stored as part of the story.
 *  - FICTIONAL case locations (the victim's home, a suspect's bar …) are defined
 *    here by the case author. They are placed on real coordinates inside a
 *    designated test area, but carry fictional names/addresses and an explicit
 *    accuracy note, so no real address or business is presented as involved.
 */
import type { Condition, SceneId } from "./case";

export type LngLat = [number, number]; // [lng, lat] — MapLibre order

/** Marker colour semantics (fixed across the game). */
export type MarkerKind =
  | "crime-scene" // red
  | "important" // yellow
  | "witness" // blue
  | "suspect" // purple
  | "poi" // white
  | "evidence"; // green

export interface CaseArea {
  country: string;
  countryCode: string; // ISO 3166-1 alpha-2, used to bias searches
  city: string;
  /** Human-readable name of the designated test area. */
  areaName: string;
  /** [west, south, east, north] */
  bounds: [number, number, number, number];
  center: LngLat;
  zoom: number;
  /** Outline of the investigation area (closed ring). */
  outline: LngLat[];
  crimeScene: LngLat;
}

export interface CaseLocation extends Condition {
  id: string;
  kind: MarkerKind;
  name: string;
  /** Fictional address as used in the case files. */
  caseAddress: string;
  /** Real area the marker sits in — real public geography only (street/square/district). */
  realArea: string;
  position: LngLat;
  /** How the marker relates to the real map. */
  accuracy: "omtrentlig" | "offentligt sted" | "kulisse";
  description: string;
  illustration?: SceneId;
  suspects: string[];
  /** Evidence and documents tied to the location (shown only once discovered). */
  items: string[];
  /** Subset of `items` that is surveillance material. */
  surveillance?: string[];
  /** Timeline event ids (shown only once visible in the timeline). */
  events: string[];
}

export interface AlibiObservation extends Condition {
  id: string;
  locationId: string;
  /** ISO local time on the case night, e.g. "2026-11-06T22:21". */
  at: string;
  until?: string;
  text: string;
  /** Source documentation. */
  sources: string[];
}

export interface AlibiClaim extends Condition {
  id: string;
  locationId: string;
  label: string;
  arrival?: string;
  departure?: string;
  /** Where the claim comes from (interrogation / statement). */
  source: string;
}

/** Per suspect: claims as stated, observations as documented. Never a verdict. */
export interface SuspectAlibi {
  suspectId: string;
  claims: AlibiClaim[];
  observations: AlibiObservation[];
}

/** Case-documented travel conditions, kept apart from present-day estimates. */
export interface TravelNote extends Condition {
  id: string;
  text: string;
  sources: string[];
}

export interface CaseGeo {
  area: CaseArea;
  /** Case night window for the time filter. */
  window: { from: string; to: string };
  locations: CaseLocation[];
  alibis: SuspectAlibi[];
  travelNotes: TravelNote[];
}
