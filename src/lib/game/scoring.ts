import type { CaseData, CaseSolution } from "@/types/case";
import type { CaseProgress, ScoreBreakdown, SubmittedReport } from "@/types/progress";
import { investigationProgress } from "./progression";
import { hintPenalty } from "./hints";

/**
 * Score weights (total 100):
 *  culprit 35 · motive 15 · method 15 · decisive evidence 10 · supporting evidence 15 · thoroughness 10
 * Concrete hints then cost 2 points each (at most 10); the total never goes below 0.
 */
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

  const matched = report.supportingItemIds.filter((id) => solution.keyItemIds.includes(id));
  const irrelevant = report.supportingItemIds.length - matched.length;
  const evidencePoints = Math.max(0, Math.min(15, matched.length * 3 - irrelevant));

  const thorough = investigationProgress(data, progress).percent;
  const thoroughPoints = Math.round((thorough / 100) * 10);

  const culpritPts = culpritOk ? 35 : 0;
  const motivePts = motiveOk ? 15 : 0;
  const methodPts = methodOk ? 15 : 0;
  const decisivePts = decisiveOk ? 10 : 0;

  const hints = hintPenalty(progress);
  const total = Math.max(0, culpritPts + motivePts + methodPts + decisivePts + evidencePoints + thoroughPoints - hints.points);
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
    culprit: { correct: culpritOk, points: culpritPts, max: 35 },
    motive: { correct: motiveOk, points: motivePts, max: 15 },
    method: { correct: methodOk, points: methodPts, max: 15 },
    decisive: { correct: decisiveOk, points: decisivePts, max: 10 },
    evidence: { matched, points: evidencePoints, max: 15 },
    thoroughness: { percent: thorough, points: thoroughPoints, max: 10 },
    hints,
    total,
    solved,
    rank,
    overlooked,
  };
}
