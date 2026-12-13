import type { PortraitId, SceneId } from "@/types/case";
import photos from "./media-manifest.json";

/**
 * Photographic case media (AI-generated illustrations, see README).
 * Files live in public/media/<kind>/<id>.webp; the manifest lists which exist.
 * Components fall back to the procedural SVG drawings when no photo exists.
 */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const portraits = new Set<string>(photos.portraits);
const scenes = new Set<string>(photos.scenes);
const locations = new Set<string>(photos.locations ?? []);

export function portraitPhoto(id: PortraitId): string | null {
  return portraits.has(id) ? `${base}/media/portraits/${id}.webp` : null;
}

export function scenePhoto(id: SceneId): string | null {
  return scenes.has(id) ? `${base}/media/scenes/${id}.webp` : null;
}

/** Establishing shot of a map location (case location id, e.g. "loc-hotel"). */
export function locationPhoto(id: string): string | null {
  return locations.has(id) ? `${base}/media/locations/${id}.webp` : null;
}
