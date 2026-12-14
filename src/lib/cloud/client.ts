import type { SupabaseClient } from "@supabase/supabase-js";

export const cloudConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let client: Promise<SupabaseClient> | null = null;

/** The signed-in Supabase client (one per tab). Loaded on demand to keep the first page light. */
export function getCloud(): Promise<SupabaseClient> {
  if (!cloudConfigured) return Promise.reject(new Error("Supabase er ikke konfigureret"));
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "casefile.auth" },
    }),
  );
  return client;
}

/** Where links in auth e-mails (confirm, reset password) send the player back to. */
export function accountUrl(): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${window.location.origin}${base}/konto/`;
}
