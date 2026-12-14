export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  if (h > 0) return `${h} t ${String(m).padStart(2, "0")} min`;
  if (m > 0) return `${m} min ${String(s).padStart(2, "0")} s`;
  return `${s} s`;
}

export function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("da-DK", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function relativeTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "lige nu";
  if (diff < 3600) return `${Math.floor(diff / 60)} min siden`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} t siden`;
  return formatTimestamp(iso);
}

/** "2026-11-06T22:21" → "22:21" (case-local wall-clock time, no timezone conversion). */
export function formatEventTime(at: string): string {
  return at.slice(11, 16);
}

const WEEKDAYS = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];
const MONTHS = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];

/** Minutes since epoch for a case-local "YYYY-MM-DDTHH:MM" key (no timezone conversion). */
export function caseMinutes(at: string): number {
  const [d, t = "00:00"] = at.split("T");
  const [y, mo, da] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);
  return Date.UTC(y, mo - 1, da, h, mi) / 60000;
}

/** "2026-11-06T17:00" → "Fredag 6. november". */
export function caseDayLabel(at: string): string {
  const [y, mo, da] = at.slice(0, 10).split("-").map(Number);
  const wd = WEEKDAYS[new Date(Date.UTC(y, mo - 1, da)).getUTCDay()];
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)} ${da}. ${MONTHS[mo - 1]}`;
}

/** "Vicepolitiinspektør Lene Thorsen — Nordsjællands Politi" → "L. Thorsen". */
export function signatureName(from: string): string {
  const words = from.split(/\s+[—–-]\s+/)[0].trim().split(/\s+/);
  if (words.length < 2) return words[0] ?? "";
  const first = words[words.length - 2];
  return `${first.charAt(0)}. ${words[words.length - 1]}`;
}
