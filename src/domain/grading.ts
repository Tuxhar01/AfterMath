import type { AssessmentItem, AttemptRecord } from './types';

export interface GradeResult {
  correctAnswer: boolean;
  correctRationale: boolean;
  score: 0 | 1;
  misconceptionCode: string | null;
  needsProbe: boolean;
  diagnosticMessage: string;
}

export type ConceptEvidenceStatus =
  | 'Demonstrated in these examples'
  | 'Mixed evidence'
  | 'Needs practice'
  | 'Incomplete';

export interface ConceptEvidenceSummary {
  concept: string;
  conceptLabel: string;
  correctCount: number;
  totalItems: number;
  attemptedCount: number;
  unsureCount: number;
  highConfidenceErrors: number;
  status: ConceptEvidenceStatus;
  diagnosis: string;
  attempts: AttemptRecord[];
}

/**
 * Pure grading per Curriculum.md evidence protocol:
 * - Score 1 only when BOTH answer and rationale are correct on first unassisted submission.
 * - Explicit unsure scores 0 with unsure flag.
 * - Wrong value + correct principle -> arithmetic check hint.
 * - Correct value + wrong reason -> probe before suggesting gap.
 * - Wrong principle -> misconception code recorded.
 */
export function gradeAttempt(
  item: AssessmentItem,
  answer: string | null,
  rationaleId: string | null,
  unsure: boolean
): GradeResult {
  if (unsure || answer === null || rationaleId === null) {
    return {
      correctAnswer: false,
      correctRationale: false,
      score: 0,
      misconceptionCode: 'unsure',
      needsProbe: false,
      diagnosticMessage: 'Marked unsure. No penalty — we can explore this together with an interactive example.',
    };
  }

  const normalizedAnswer = answer.trim();
  const correctAnswer = normalizedAnswer === item.key.trim();
  const correctRationale = rationaleId === item.correctReason;
  const score: 0 | 1 = correctAnswer && correctRationale ? 1 : 0;

  if (score === 1) {
    return {
      correctAnswer: true,
      correctRationale: true,
      score: 1,
      misconceptionCode: null,
      needsProbe: false,
      diagnosticMessage: 'Both the outcome and the principle match this scenario.',
    };
  }

  if (correctAnswer && !correctRationale) {
    return {
      correctAnswer: true,
      correctRationale: false,
      score: 0,
      misconceptionCode: item.misconceptionByReason[rationaleId] ?? 'ambiguous_reason',
      needsProbe: true,
      diagnosticMessage:
        'Your value matches, though your stated reason suggests a different rule. Let us probe that reasoning briefly.',
    };
  }

  if (!correctAnswer && correctRationale) {
    return {
      correctAnswer: false,
      correctRationale: true,
      score: 0,
      misconceptionCode: 'arithmetic_slip',
      needsProbe: false,
      diagnosticMessage: 'Your principle is sound — check the arithmetic step by step.',
    };
  }

  return {
    correctAnswer: false,
    correctRationale: false,
    score: 0,
    misconceptionCode: item.misconceptionByReason[rationaleId] ?? 'wrong_principle',
    needsProbe: false,
    diagnosticMessage: 'More evidence needed — compare what changed across the full period or after each event.',
  };
}

/**
 * Summarizes concept evidence following Curriculum.md rules:
 * - Only report a misconception label after 2 consistent errors with the same code.
 * - 2/2 -> "Demonstrated in these examples"
 * - 1/2 -> "Mixed evidence"
 * - 0/2 -> "Needs practice"
 */
export function summarizeConceptEvidence(
  concept: string,
  conceptLabel: string,
  attempts: AttemptRecord[],
  expectedItems = 2
): ConceptEvidenceSummary {
  const firstAttempts = attempts.filter((a) => !a.assisted && a.concept === concept);
  const correctCount = firstAttempts.reduce((acc, a) => acc + a.score, 0);
  const unsureCount = firstAttempts.filter((a) => a.unsure).length;
  const highConfidenceErrors = firstAttempts.filter((a) => a.confidence === 3 && a.score === 0).length;

  let status: ConceptEvidenceStatus;
  if (firstAttempts.length < expectedItems) {
    status = 'Incomplete';
  } else if (correctCount >= expectedItems) {
    status = 'Demonstrated in these examples';
  } else if (correctCount >= 1) {
    status = 'Mixed evidence';
  } else {
    status = 'Needs practice';
  }

  const codeCounts = new Map<string, number>();
  for (const a of firstAttempts) {
    if (a.score === 0 && a.misconceptionCode && a.misconceptionCode !== 'unsure' && a.misconceptionCode !== 'arithmetic_slip') {
      codeCounts.set(a.misconceptionCode, (codeCounts.get(a.misconceptionCode) ?? 0) + 1);
    }
  }

  let diagnosis = 'More evidence needed';
  if (status === 'Demonstrated in these examples') {
    diagnosis = 'Consistent principle and calculation across both examples.';
  } else if (status === 'Incomplete') {
    diagnosis = 'Missing responses — paired gain is withheld until both items are answered.';
  } else {
    const repeated = [...codeCounts.entries()].find(([, count]) => count >= 2);
    if (repeated) {
      diagnosis = describeMisconception(repeated[0]);
    } else if (firstAttempts.some((a) => a.misconceptionCode === 'arithmetic_slip')) {
      diagnosis = 'Principle appears intact in at least one item — double-check the arithmetic.';
    }
  }

  return {
    concept,
    conceptLabel,
    correctCount,
    totalItems: expectedItems,
    attemptedCount: firstAttempts.length,
    unsureCount,
    highConfidenceErrors,
    status,
    diagnosis,
    attempts: firstAttempts,
  };
}

export function describeMisconception(code: string): string {
  switch (code) {
    case 'single_period':
      return 'You may be comparing different time periods (counting a single period instead of the full horizon).';
    case 'off_by_one':
      return 'You may be counting one period too few across an inclusive range.';
    case 'add_not_multiply':
      return 'You may be adding the rate and count instead of multiplying recurring periods.';
    case 'final_not_min':
      return 'You may be checking the ending balance rather than the lowest point after each event.';
    case 'ignore_capacity':
      return 'You may be assuming inflow is stored without checking tank capacity overflow.';
    case 'precision_as_recall':
      return 'You may be confusing precision (accuracy among flagged items) with recall (share of all false items caught).';
    case 'sales_as_profit':
      return 'You may be treating sales revenue as profit without subtracting production and fixed costs.';
    case 'total_as_peak':
      return 'You may be judging hourly feasibility from total daily energy instead of the peak window limit.';
    default:
      return 'More evidence needed';
  }
}

/**
 * Paired gain formula from QA.md: (postCorrect - preCorrect) / total * 100 percentage points.
 * Returns null if baseline or post block is incomplete (missing stays missing).
 */
export function computePairedGainPoints(
  preAttempts: AttemptRecord[],
  postAttempts: AttemptRecord[],
  totalItems = 4
): number | null {
  const validPre = preAttempts.filter((a) => a.stage === 'baseline' && !a.assisted);
  const validPost = postAttempts.filter((a) => a.stage === 'transfer' && !a.assisted);
  if (validPre.length < totalItems || validPost.length < totalItems) return null;
  const preCorrect = validPre.slice(0, totalItems).reduce((s, a) => s + a.score, 0);
  const postCorrect = validPost.slice(0, totalItems).reduce((s, a) => s + a.score, 0);
  return ((postCorrect - preCorrect) / totalItems) * 100;
}
