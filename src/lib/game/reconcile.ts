import type { CaseData } from "@/types/case";
import type { CaseProgress, GameSave } from "@/types/progress";
import { getCase } from "@/data/cases";
import { computeDiscovered, emptyProgress } from "./progression";

/**
 * Keeps saved progress valid when a case is updated (new evidence, renamed questions, removed items).
 * Runs every time a save is loaded – from the browser or from the cloud – and never throws away
 * progress that still means something:
 *  - fields added in later versions get their defaults,
 *  - references to items, questions and suspects that no longer exist are dropped,
 *  - material whose conditions are now met is unlocked (so new start material appears),
 *  - material already found stays found, even if its conditions were made stricter.
 * A case that no longer exists is left untouched.
 */
export function reconcileProgress(data: CaseData, saved: CaseProgress): CaseProgress {
  const base = emptyProgress(data.meta.id);
  const p: CaseProgress = {
    ...base,
    ...saved,
    flags: Array.isArray(saved.flags) ? saved.flags : [],
    discovered: Array.isArray(saved.discovered) ? saved.discovered : [],
    viewed: Array.isArray(saved.viewed) ? saved.viewed : [],
    relevant: Array.isArray(saved.relevant) ? saved.relevant : [],
    askedQuestions: Array.isArray(saved.askedQuestions) ? saved.askedQuestions : [],
    notes: saved.notes && typeof saved.notes === "object" ? saved.notes : {},
    notebook: typeof saved.notebook === "string" ? saved.notebook : "",
    activity: Array.isArray(saved.activity) ? saved.activity : [],
    board: {
      nodes: Array.isArray(saved.board?.nodes) ? saved.board.nodes : [],
      edges: Array.isArray(saved.board?.edges) ? saved.board.edges : [],
      viewport: saved.board?.viewport ?? base.board.viewport,
    },
    playSeconds: Number.isFinite(saved.playSeconds) ? saved.playSeconds : 0,
  };

  const items = new Set(data.items.map((i) => i.id));
  const questions = new Set(data.interrogations.flatMap((r) => r.questions.map((q) => q.id)));
  const suspects = new Set(data.suspects.map((s) => s.id));
  const known = (id: string) => items.has(id);

  const discovered =
    p.status === "not_started"
      ? []
      : [...new Set([...p.discovered.filter(known), ...computeDiscovered(data, new Set(p.flags))])];

  // Board: drop cards for material or people that no longer exist, and the strings tied to them.
  const nodes = p.board.nodes.filter((n) => {
    if (n.type === "item") return !n.refId || items.has(n.refId);
    if (n.type === "suspect") return !n.refId || suspects.has(n.refId);
    return true;
  });
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = p.board.edges.filter((e) => nodeIds.has(e.from) && nodeIds.has(e.to));

  return {
    ...p,
    caseId: data.meta.id,
    discovered,
    viewed: p.viewed.filter(known),
    relevant: p.relevant.filter(known),
    askedQuestions: p.askedQuestions.filter((q) => questions.has(q)),
    board: { ...p.board, nodes, edges },
  };
}

/** Reconciles every case in a save with the current case data. */
export function reconcileSave(save: GameSave): GameSave {
  const cases: GameSave["cases"] = {};
  for (const [id, p] of Object.entries(save.cases ?? {})) {
    const data = getCase(id);
    cases[id] = data && p ? reconcileProgress(data, p) : p;
  }
  return { ...save, cases };
}
