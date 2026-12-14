/**
 * Playtime idle limit (ms). The play clock stops ticking when there has been no
 * user activity (input, scrolling, tab becoming visible, or a playing video) for
 * this long, so statistics are not inflated by tabs left open.
 */
export const IDLE_LIMIT = 3 * 60 * 1000;

/** True while any <video> on the page is playing; watching footage counts as activity. */
export function isVideoPlaying(): boolean {
  if (typeof document === "undefined") return false;
  return Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.ended);
}
