import { cloudConfigured, getCloud } from "./client";
import { APP_VERSION } from "./feedback";

/**
 * Error logging for the alpha: script errors in the player's browser are sent to Supabase
 * (table `client_errors`, insert-only). Only the error, the page and the browser are sent –
 * no account, no game data. At most a few per page load, each distinct message once.
 */
const MAX_PER_LOAD = 5;
const sent = new Set<string>();

/** Noise that says nothing about the game (browser extensions, cross-origin scripts, benign browser warnings). */
const IGNORE = [/^Script error\.?$/i, /ResizeObserver loop/i, /chrome-extension:|moz-extension:|safari-extension:/i, /^AbortError/i, /Load failed$/i];

export function reportError(error: unknown, source?: string): void {
  if (!cloudConfigured || typeof window === "undefined") return;
  if (process.env.NODE_ENV !== "production") return;
  const err = error instanceof Error ? error : new Error(typeof error === "string" ? error : JSON.stringify(error ?? "ukendt fejl"));
  const message = `${err.name}: ${err.message}`.slice(0, 500);
  const stack = (err.stack ?? "").slice(0, 2000);
  if (IGNORE.some((r) => r.test(message) || r.test(source ?? "") || r.test(stack))) return;
  if (sent.has(message) || sent.size >= MAX_PER_LOAD) return;
  sent.add(message);
  getCloud()
    .then((cloud) =>
      cloud.from("client_errors").insert({
        message,
        source: source?.slice(0, 300) ?? null,
        stack: stack || null,
        page: window.location.pathname.slice(0, 200),
        client: navigator.userAgent.slice(0, 300),
        app_version: APP_VERSION,
      }),
    )
    .catch(() => {
      /* Logging must never break the game. */
    });
}
