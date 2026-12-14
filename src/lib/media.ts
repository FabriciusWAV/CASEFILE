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
const videos = new Set<string>((photos as { videos?: string[] }).videos ?? []);

export function portraitPhoto(id: PortraitId): string | null {
  return portraits.has(id) ? `${base}/media/portraits/${id}.webp` : null;
}

export function scenePhoto(id: SceneId): string | null {
  return scenes.has(id) ? `${base}/media/scenes/${id}.webp` : null;
}

/** Responsive srcset for a photo path from the functions above (small variant: <id>-sm.webp, see npm run media:variants). */
export function photoSrcSet(src: string, smallWidth: number, fullWidth: number): string {
  return `${src.replace(/\.webp$/, "-sm.webp")} ${smallWidth}w, ${src} ${fullWidth}w`;
}

/** Establishing shot of a map location (case location id, e.g. "loc-hotel"). */
export function locationPhoto(id: string): string | null {
  return locations.has(id) ? `${base}/media/locations/${id}.webp` : null;
}

/** A video clip (public/media/videos/<id>.mp4), or null when the file does not exist. */
export function videoSrc(id: string): string | null {
  return videos.has(id) ? `${base}/media/videos/${id}.mp4` : null;
}
