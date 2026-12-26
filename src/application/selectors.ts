import { getLabPackage } from '@/content';
import { buildReasoningTrail, type ReasoningTrail } from '@/domain/diagnosis';
import { computePairedGainPoints, summarizeConceptEvidence, type ConceptEvidenceSummary } from '@/domain/grading';
import { runBusiness, runEnergy, runNews, runWater } from '@/domain/labs';
import { compareSalaryPaths, runSalaryDetailed, SALARY_OPENING_PAISE, type SalaryRowDetailed } from '@/domain/salary';
import type { AttemptRecord, LabId, RunRecord } from '@/domain/types';

export function selectSalaryRows(choices: readonly number[]): SalaryRowDetailed[] {
  return runSalaryDetailed(choices);
}

export function selectSalaryOpenForStep(choices: readonly number[], step: number): number {
  if (step <= 1) return SALARY_OPENING_PAISE;
  const rows = runSalaryDetailed(choices.slice(0, step - 1));
  return rows[rows.length - 1]?.close ?? SALARY_OPENING_PAISE;
}

export function selectSalaryComparison(pathA: readonly number[], pathB: readonly number[], horizon?: number) {
  return compareSalaryPaths(pathA, pathB, horizon);
}

export function selectLabRows(lab: LabId, choices: readonly number[]) {
  switch (lab) {
    case 'salary':
      return runSalaryDetailed(choices);
    case 'water':
      return runWater(choices);
    case 'news':
      return runNews(choices);
    case 'business':
      return runBusiness(choices);
    case 'energy':
      return runEnergy(choices);
  }
}

export interface RunEvidenceReport {
  baselineForm: 'A' | 'B';
  transferForm: 'A' | 'B';
  baselineSkipped: boolean;
  baselineSummaries: ConceptEvidenceSummary[];
  transferSummaries: ConceptEvidenceSummary[];
  pairedGainPoints: number | null;
  appliedBaseline: AttemptRecord | null;
  appliedTransfer: AttemptRecord | null;
  delayedAttempts: AttemptRecord[];
  highConfidenceErrors: number;
  unsureCount: number;
  nextPractice: string;
  reasoningTrails: ReasoningTrail[];
}

export function selectEvidenceReport(run: RunRecord, attempts: AttemptRecord[]): RunEvidenceReport {
  const pkg = getLabPackage(run.lab);
  const baselineForm = run.form === 'AB' ? 'A' : 'B';
  const transferForm = run.form === 'AB' ? 'B' : 'A';
  const itemsPerConcept = 2;

  const baseItems = pkg.items.filter((i) => i.form === baselineForm && !i.isApplied);
  const transItems = pkg.items.filter((i) => i.form === transferForm && !i.isApplied);
  const baseItemIds = new Set(baseItems.map((i) => i.id));
  const transItemIds = new Set(transItems.map((i) => i.id));

  const baselineAttempts = attempts.filter((a) => a.stage === 'baseline' && !a.assisted && baseItemIds.has(a.itemId));
  const transferAttempts = attempts.filter((a) => a.stage === 'transfer' && !a.assisted && transItemIds.has(a.itemId));

  const appliedBaseline =
    attempts.find((a) => a.stage === 'baseline' && pkg.items.some((i) => i.id === a.itemId && i.isApplied)) ?? null;
  const appliedTransfer =
    attempts.find((a) => a.stage === 'transfer' && pkg.items.some((i) => i.id === a.itemId && i.isApplied)) ?? null;

  const delayedAttempts = attempts.filter((a) => a.stage === 'delayed' && !a.assisted);

  const baselineSummaries = pkg.concepts.map((c) =>
    summarizeConceptEvidence(c.id, c.label, baselineAttempts, itemsPerConcept)
  );
  const transferSummaries = pkg.concepts.map((c) =>
    summarizeConceptEvidence(c.id, c.label, transferAttempts, itemsPerConcept)
  );

  const totalScored = pkg.concepts.length * itemsPerConcept;
  const pairedGainPoints = run.baselineSkipped
    ? null
    : computePairedGainPoints(baselineAttempts, transferAttempts, totalScored);

  const allScored = [...baselineAttempts, ...transferAttempts];
  const highConfidenceErrors = allScored.filter((a) => a.confidence === 3 && a.score === 0).length;
  const unsureCount = allScored.filter((a) => a.unsure).length;

  const weakest = transferSummaries.find((s) => s.status !== 'Demonstrated in these examples');
  const nextPractice = weakest
    ? `Revisit the interactive repair for "${weakest.conceptLabel}", then try the delayed check.`
    : 'Strong transfer across these examples. Try another lab or schedule the 48–72 hour delayed check.';

  const reasoningTrails = pkg.concepts.map((c) =>
    buildReasoningTrail(run.lab, c.id, c.label, attempts, itemsPerConcept)
  );

  return {
    baselineForm,
    transferForm,
    baselineSkipped: run.baselineSkipped,
    baselineSummaries,
    transferSummaries,
    pairedGainPoints,
    appliedBaseline,
    appliedTransfer,
    delayedAttempts,
    highConfidenceErrors,
    unsureCount,
    nextPractice,
    reasoningTrails,
  };
}
