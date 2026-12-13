import type { GameSave } from "@/types/progress";
import { SAVE_VERSION, type GameRepository } from "./repository";

const KEY = "casefile.save.v1";

export class LocalStorageRepository implements GameRepository {
  async load(): Promise<GameSave | null> {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GameSave;
      if (parsed.version !== SAVE_VERSION || typeof parsed.cases !== "object") return null;
      return parsed;
    } catch {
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
