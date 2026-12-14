import type { CaseProgress, CaseResult, GameSave } from "@/types/progress";

/** One row of public.case_progress. progress = null means the case was restarted. */
export interface CloudCaseRow {
  case_id: string;
  progress: CaseProgress | null;
  updated_at: number;
}

export interface CloudResultRow {
  case_id: string;
  submitted_at: string;
  total: number;
  solved: boolean;
  rank: string;
  play_seconds: number;
  hints_used: number;
  team: boolean;
}

const ms = (iso?: string) => (iso ? Date.parse(iso) || 0 : 0);
const resultKey = (caseId: string, submittedAt: string) => `${caseId}|${ms(submittedAt)}`;

/** Last time a case changed on this device: its last play, or its last restart. */
export function caseTime(save: GameSave, caseId: string): number {
  const p = save.cases[caseId];
  return Math.max(ms(p?.lastPlayedAt), ms(p?.startedAt), ms(save.resets?.[caseId]));
}

export function toResultRow(r: CaseResult): CloudResultRow {
  return {
    case_id: r.caseId,
    submitted_at: r.submittedAt,
    total: r.total,
    solved: r.solved,
    rank: r.rank,
    play_seconds: Math.round(r.playSeconds),
    hints_used: r.hintsUsed,
    team: r.team,
  };
}

export function fromResultRow(r: CloudResultRow): CaseResult {
  return {
    caseId: r.case_id,
    submittedAt: new Date(r.submitted_at).toISOString(),
    total: r.total,
    solved: r.solved,
    rank: r.rank,
    playSeconds: r.play_seconds,
    hintsUsed: r.hints_used,
    team: r.team,
  };
}

/** Saves from before the history existed: closed cases become history entries. */
export function normaliseSave(save: GameSave): GameSave {
  const history = [...(save.history ?? [])];
  const known = new Set(history.map((h) => resultKey(h.caseId, h.submittedAt)));
  let changed = !save.history;
  for (const p of Object.values(save.cases)) {
    if (!p.report || !p.score || known.has(resultKey(p.caseId, p.report.submittedAt))) continue;
    history.push({
      caseId: p.caseId,
      submittedAt: p.report.submittedAt,
      total: p.score.total,
      solved: p.score.solved,
      rank: p.score.rank,
      playSeconds: p.playSeconds,
      hintsUsed: p.score.hints?.used ?? 0,
      team: false,
    });
    changed = true;
  }
  return changed ? { ...save, history } : save;
}

/**
 * Merges the cloud copy into the local save. Per case the newer side wins (a restart counts as a
 * change); the result history is the union of both. Returns what the cloud is missing.
 */
export function mergeSave(local: GameSave, rows: CloudCaseRow[], results: CloudResultRow[]) {
  const cases = { ...local.cases };
  const resets = { ...local.resets };
  const remote = new Map(rows.map((r) => [r.case_id, r]));
  const ids = new Set([...Object.keys(cases), ...Object.keys(resets), ...remote.keys()]);
  const push: string[] = [];
  let changed = false;

  for (const id of ids) {
    const r = remote.get(id);
    const lt = caseTime(local, id);
    if (r && r.updated_at > lt) {
      if (r.progress) cases[id] = r.progress;
      else {
        delete cases[id];
        resets[id] = new Date(r.updated_at).toISOString();
      }
      changed = true;
    } else if (lt > (r?.updated_at ?? 0)) {
      push.push(id);
    }
  }

  const history = [...(local.history ?? [])];
  const localKeys = new Set(history.map((h) => resultKey(h.caseId, h.submittedAt)));
  const remoteKeys = new Set(results.map((r) => resultKey(r.case_id, r.submitted_at)));
  for (const r of results)
    if (!localKeys.has(resultKey(r.case_id, r.submitted_at))) {
      history.push(fromResultRow(r));
      changed = true;
    }
  history.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const pushResults = history.filter((h) => !remoteKeys.has(resultKey(h.caseId, h.submittedAt)));

  const save: GameSave = changed ? { ...local, cases, resets, history } : local;
  return { save, changed, push, pushResults };
}
