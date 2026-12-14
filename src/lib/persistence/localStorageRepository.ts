import type { GameSave } from "@/types/progress";
import { SAVE_VERSION, type GameRepository } from "./repository";

const KEY = "casefile.save.v1";
/** A save that could not be read is copied here before it is replaced, so it can be recovered by hand. */
const BACKUP_KEY = "casefile.save.backup";

/**
 * Upgrades a save from an older format. Add one step per new SAVE_VERSION, e.g.
 *   if (raw.version === 1) raw = { ...raw, version: 2, newField: … };
 * Returns null for anything that is not a save.
 */
export function migrateSave(raw: unknown): GameSave | null {
  if (!raw || typeof raw !== "object") return null;
  const save = raw as Partial<GameSave> & { version?: unknown };
  if (typeof save.cases !== "object" || save.cases === null) return null;
  if (save.version === SAVE_VERSION) return save as GameSave;
  return null;
}

function backup(raw: string) {
  try {
    window.localStorage.setItem(BACKUP_KEY, raw);
  } catch {
    /* Storage full: nothing more we can do. */
  }
}

export class LocalStorageRepository implements GameRepository {
  async load(): Promise<GameSave | null> {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    try {
      const save = migrateSave(JSON.parse(raw));
      if (!save) backup(raw);
      return save;
    } catch {
      backup(raw);
      return null;
    }
  }

  async save(save: GameSave): Promise<void> {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEY, JSON.stringify(save));
  }

  async clear(): Promise<void> {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(KEY);
  }
}

export const repository: GameRepository = new LocalStorageRepository();
