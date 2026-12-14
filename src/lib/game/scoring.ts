import type { CaseData, CaseSolution } from "@/types/case";
import type { CaseProgress, ScoreBreakdown, SubmittedReport } from "@/types/progress";
import { investigationProgress } from "./progression";
import { hintPenalty } from "./hints";

/**
 * Score weights (total 100):
 *  culprit 35 · motive 15 · method 15 · decisive evidence 10 · supporting evidence 15 · thoroughness 10
 * A case with extra report questions moves 15 points to them: culprit 30 · motive 10 · method 10,
 * and the questions share 15 (any remainder goes to the culprit).
 * Concrete hints then cost 2 points each (at most 10); the total never goes below 0.
 */
/** How many key items (besides the decisive one) a report must cite for full evidence points. */
export function evidenceGoal(solution: CaseSolution, decisiveItemId?: string): number {
  const available = solution.keyItemIds.filter((id) => id !== decisiveItemId).length;
  return Math.max(1, Math.min(5, available));
}

export function scoreReport(
  data: CaseData,
  solution: CaseSolution,
  report: SubmittedReport,
  progress: CaseProgress,
): ScoreBreakdown {
  const culpritOk = report.culpritId === solution.culpritId;
  const motiveOk = report.motiveId === solution.motiveId;
  const methodOk = report.methodId === solution.methodId;
  const decisiveOk = solution.decisiveItemIds.includes(report.decisiveItemId);

  // The decisive item earns its own points, so citing it again as support counts for nothing.
  const supporting = report.supportingItemIds.filter((id) => id !== report.decisiveItemId);
  const matched = supporting.filter((id) => solution.keyItemIds.includes(id));
  const irrelevant = supporting.length - matched.length;
  // Full marks for citing five key items (or all of them, when the decisive item leaves fewer); -1 per irrelevant item.
  const evidenceTarget = evidenceGoal(solution, report.decisiveItemId);
  const evidencePoints = Math.max(0, Math.min(15, Math.round((matched.length * 15) / evidenceTarget) - irrelevant));

  // Thoroughness rewards having examined the material that matters, not opening everything:
  // the share of the case's key items the player actually opened.
  const keyViewed = solution.keyItemIds.filter((id) => progress.viewed.includes(id)).length;
  const thorough = solution.keyItemIds.length ? Math.round((keyViewed / solution.keyItemIds.length) * 100) : investigationProgress(data, progress).percent;
  const thoroughPoints = Math.round((thorough / 100) * 10);

  const qs = data.report.questions ?? [];
  const perQ = qs.length ? Math.floor(15 / qs.length) : 0;
  const culpritMax = qs.length ? 30 + (15 - perQ * qs.length) : 35;
  const sideMax = qs.length ? 10 : 15;
  const questions = qs.map((q) => {
    const correct = !!solution.answers?.[q.id] && report.answers?.[q.id] === solution.answers[q.id];
    return { id: q.id, correct, points: correct ? perQ : 0, max: perQ };
  });
  const questionPts = questions.reduce((n, q) => n + q.points, 0);

  const culpritPts = culpritOk ? culpritMax : 0;
  const motivePts = motiveOk ? sideMax : 0;
  const methodPts = methodOk ? sideMax : 0;
  const decisivePts = decisiveOk ? 10 : 0;

  const hints = hintPenalty(progress, data);
  const total = Math.max(0, culpritPts + motivePts + methodPts + decisivePts + questionPts + evidencePoints + thoroughPoints - hints.points);
  const solved = culpritOk;

  let rank: string;
  if (!solved) rank = "Sagen er ikke opklaret";
  else if (total >= 90) rank = "Mesterefterforsker";
  else if (total >= 75) rank = "Skarp efterforsker";
  else if (total >= 60) rank = "Opklaret – med huller";
  else rank = "Rigtig person, svag sag";

  const cited = new Set([...report.supportingItemIds, report.decisiveItemId]);
  const overlooked = solution.keyItemIds.filter((id) => !cited.has(id));

  return {
    culprit: { correct: culpritOk, points: culpritPts, max: culpritMax },
    motive: { correct: motiveOk, points: motivePts, max: sideMax },
    method: { correct: methodOk, points: methodPts, max: sideMax },
    decisive: { correct: decisiveOk, points: decisivePts, max: 10 },
    ...(qs.length ? { questions } : {}),
    evidence: { matched, points: evidencePoints, max: 15 },
    thoroughness: { percent: thorough, points: thoroughPoints, max: 10, keyViewed, keyTotal: solution.keyItemIds.length },
    hints,
    total,
    solved,
    rank,
    overlooked,
  };
}
