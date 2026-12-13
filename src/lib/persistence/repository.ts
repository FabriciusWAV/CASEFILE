import type { GameSave } from "@/types/progress";

/**
 * Storage abstraction for player progress.
 *
 * Pre-alpha uses `LocalStorageRepository`. A future `SupabaseRepository`
 * implements the same interface (keyed by the authenticated user id) so
 * the rest of the app does not change. See `docs/supabase-schema.sql`.
 */
export interface GameRepository {
  load(): Promise<GameSave | null>;
  save(save: GameSave): Promise<void>;
  clear(): Promise<void>;
}

export const SAVE_VERSION = 1 as const;

export function emptySave(): GameSave {
  return { version: SAVE_VERSION, cases: {} };
}
