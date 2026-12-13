import type { CaseData, Interrogation, Question, TimelineEvent } from "@/types/case";
import type { CaseProgress } from "@/types/progress";
import { isMet } from "./conditions";

export function emptyProgress(caseId: string): CaseProgress {
  return {
    caseId,
    status: "not_started",
    playSeconds: 0,
    flags: [],
    discovered: [],
    viewed: [],
    relevant: [],
    notes: {},
    notebook: "",
    askedQuestions: [],
    board: { nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 } },
    activity: [],
  };
}

/** Returns item ids whose unlock conditions are met with the given flags. */
export function computeDiscovered(data: CaseData, flags: ReadonlySet<string>): string[] {
  return data.items.filter((i) => isMet(i, flags)).map((i) => i.id);
}

export function availableQuestions(interrogation: Interrogation, flags: ReadonlySet<string>): Question[] {
  return interrogation.questions.filter((q) => isMet(q, flags));
}

export interface InterrogationStatus {
  asked: number;
  available: number;
  total: number;
  label: "Ikke påbegyndt" | "I gang" | "Nye spørgsmål" | "Udtømt";
}

export function interrogationStatus(
  interrogation: Interrogation,
  flags: ReadonlySet<string>,
  asked: ReadonlySet<string>,
): InterrogationStatus {
  const available = availableQuestions(interrogation, flags);
  const askedCount = interrogation.questions.filter((q) => asked.has(q.id)).length;
  const pending = available.filter((q) => !asked.has(q.id)).length;
  let label: InterrogationStatus["label"] = "I gang";
  if (askedCount === 0) label = "Ikke påbegyndt";
  else if (pending > 0) label = "Nye spørgsmål";
  else if (askedCount === interrogation.questions.length) label = "Udtømt";
  return { asked: askedCount, available: available.length, total: interrogation.questions.length, label };
}

export function visibleTimeline(data: CaseData, flags: ReadonlySet<string>): TimelineEvent[] {
  return data.timeline
    .filter((e) => {
      if (e.requires || e.requiresAny) return isMet(e, flags);
      return e.sources.some((s) => flags.has(`viewed:${s}`));
    })
    .sort((a, b) => a.at.localeCompare(b.at));
}

/** Overall progress used for dashboard status and the thoroughness score. */
export function investigationProgress(data: CaseData, p: CaseProgress) {
  const totalItems = data.items.length;
  const totalQuestions = data.interrogations.reduce((n, i) => n + i.questions.length, 0);
  const viewed = data.items.filter((i) => p.viewed.includes(i.id)).length;
  const asked = p.askedQuestions.length;
  const percent = Math.round(((viewed + asked) / (totalItems + totalQuestions)) * 100);
  return { totalItems, viewed, totalQuestions, asked, percent: Math.min(100, percent) };
}
