import type { AttemptRecord, LabId } from './types';
import { describeMisconception } from './grading';

export type AttemptClassification =
  | 'sound'
  | 'arithmetic_error'
  | 'concealed_misconception'
  | 'conceptual_error'
  | 'uncertainty'
  | 'incomplete';

export type DiagnosisConfidence =
  | 'demonstrated'
  | 'confirmed_misconception'
  | 'ambiguous'
  | 'needs_more_evidence'
  | 'incomplete';

export interface CompetingHypothesis {
  code: string;
  label: string;
  supportingAttempts: number;
  status: 'confirmed' | 'possible' | 'ruled_out';
}

export interface CounterfactualRecommendation {
  lab: LabId;
  forkStep: number;
  title: string;
  variableToChange: string;
  predictionPrompt: string;
  explanationPrompt: string;
}

export interface ReasoningTrail {
  concept: string;
  conceptLabel: string;
  status: DiagnosisConfidence;
  classifications: Array<{ attemptId: string; stage: AttemptRecord['stage']; kind: AttemptClassification; code: string | null }>;
  hypotheses: CompetingHypothesis[];
  summary: string;
  assistedRetrySucceeded: boolean;
  independentTransferSucceeded: boolean | null;
  failedTransferAfterAssistedRetry: boolean;
  recommendedExperiment: CounterfactualRecommendation | null;
}

export function classifyAttempt(attempt: AttemptRecord): AttemptClassification {
  if (attempt.unsure) return 'uncertainty';
  if (attempt.answer === null || attempt.rationaleId === null) return 'incomplete';
  if (attempt.correctAnswer && attempt.correctRationale) return 'sound';
  if (!attempt.correctAnswer && attempt.correctRationale) return 'arithmetic_error';
  if (attempt.correctAnswer && !attempt.correctRationale) return 'concealed_misconception';
  return 'conceptual_error';
}

export function getCounterfactualRecommendation(
  lab: LabId,
  concept: string
): CounterfactualRecommendation | null {
  switch (concept) {
    case 'equal_horizon_total':
      return {
        lab,
        forkStep: 1,
        title: 'Compare equal horizons on the phone choice',
        variableToChange: 'Switch January from 12 instalments to Buy outright',
        predictionPrompt: 'Before replaying: which path finishes higher in December once all obligations settle?',
        explanationPrompt: 'Why does the monthly payment feel smaller in January yet cost more by December?',
      };
    case 'timing_minimum':
      return {
        lab,
        forkStep: 4,
        title: 'Test timing under the April bill shock',
        variableToChange: 'Toggle April between Pay bill in full and Three instalments',
        predictionPrompt: 'Before replaying: what happens to the lowest balance right after the bill arrives?',
        explanationPrompt: 'Why can splitting a bill protect liquidity even when total cost is slightly higher?',
      };
    case 'stock_flow':
      return {
        lab,
        forkStep: 1,
        title: 'Inspect Day 1 overflow vs dry-day buffer',
        variableToChange: 'Compare Essential only (120 L) vs Essential + garden (180 L) on Day 1',
        predictionPrompt: 'Before replaying: how much rain still spills over the 600 L rim on Day 1?',
        explanationPrompt: 'Why does spilled inflow never carry forward to dry days?',
      };
    case 'base_rate':
      return {
        lab,
        forkStep: 1,
        title: 'Compare Broad vs Narrow verification filters',
        variableToChange: 'Switch Step 1 between Broad filter and Narrow filter',
        predictionPrompt: 'Before replaying: which queue gives a higher share of false stories per review hour?',
        explanationPrompt: 'Why does a high detection rate still leave many true stories inside the flagged queue?',
      };
    case 'contribution_margin':
      return {
        lab,
        forkStep: 1,
        title: 'Compare printing 25 vs 50 sheets on a quiet day',
        variableToChange: 'Switch Day 1 between Print 25 and Print 50',
        predictionPrompt: 'Before replaying: how does unsold waste change Day 1 profit?',
        explanationPrompt: 'Why does higher sales revenue not automatically mean higher profit?',
      };
    case 'peak_vs_total':
      return {
        lab,
        forkStep: 2,
        title: 'Test running vs deferring during the 5 kW peak hour',
        variableToChange: 'Switch Hour 2 between Run 2 kW now and Defer to backlog',
        predictionPrompt: 'Before replaying: how many kWh go unmet if the job runs at peak?',
        explanationPrompt: 'Why can total daily capacity look fine while an individual hour still overloads?',
      };
    default:
      return null;
  }
}

/**
 * Evidence-based misconception diagnosis engine.
 * - Strictly separates independent first attempts from assisted practice/retries.
 * - Requires >= 2 corroborating independent errors with the same code before confirming a misconception.
 * - Explicitly flags failed transfer after a successful assisted retry.
 */
export function buildReasoningTrail(
  lab: LabId,
  concept: string,
  conceptLabel: string,
  attempts: AttemptRecord[],
  expectedTransferItems = 2
): ReasoningTrail {
  const conceptAttempts = attempts.filter((a) => a.concept === concept);
  const independent = conceptAttempts.filter(
    (a) => !a.assisted && (a.stage === 'baseline' || a.stage === 'transfer' || a.stage === 'delayed')
  );
  const transferIndependent = conceptAttempts.filter((a) => !a.assisted && a.stage === 'transfer');
  const assistedRetries = conceptAttempts.filter((a) => a.assisted && a.stage === 'retry');

  const classifications = independent.map((a) => ({
    attemptId: a.id,
    stage: a.stage,
    kind: classifyAttempt(a),
    code: a.misconceptionCode,
  }));

  const codeCounts = new Map<string, number>();
  for (const c of classifications) {
    if (c.code && c.code !== 'unsure' && c.code !== 'arithmetic_slip') {
      codeCounts.set(c.code, (codeCounts.get(c.code) ?? 0) + 1);
    }
  }

  const hypotheses: CompetingHypothesis[] = [...codeCounts.entries()].map(([code, count]) => ({
    code,
    label: describeMisconception(code),
    supportingAttempts: count,
    status: count >= 2 ? 'confirmed' : 'possible',
  }));

  const transferCorrect = transferIndependent.reduce((s, a) => s + a.score, 0);
  const transferComplete = transferIndependent.length >= expectedTransferItems;
  const independentTransferSucceeded = transferComplete ? transferCorrect >= expectedTransferItems : null;
  const assistedRetrySucceeded = assistedRetries.some((a) => a.score === 1);
  const failedTransferAfterAssistedRetry =
    assistedRetrySucceeded && transferComplete && transferCorrect < expectedTransferItems;

  const hasConfirmed = hypotheses.some((h) => h.status === 'confirmed');
  const hasConcealed = classifications.some((c) => c.kind === 'concealed_misconception');
  const hasArithmeticOnly =
    classifications.some((c) => c.kind === 'arithmetic_error') && hypotheses.length === 0;

  let status: DiagnosisConfidence;
  let summary: string;

  if (independentTransferSucceeded === true) {
    status = 'demonstrated';
    summary = 'Sound calculation and reasoning demonstrated independently across unfamiliar contexts.';
  } else if (hasConfirmed) {
    status = 'confirmed_misconception';
    const top = hypotheses.find((h) => h.status === 'confirmed')!;
    summary = `Corroborated across ${top.supportingAttempts} independent attempts: ${top.label}`;
  } else if (independent.length === 0) {
    status = 'incomplete';
    summary = 'No independent evidence recorded yet — missing data is kept separate from incorrect answers.';
  } else if (hasConcealed) {
    status = 'ambiguous';
    summary = 'A correct answer appeared with an uncertain or conflicting reason. Use a quick follow-up probe before concluding.';
  } else if (hasArithmeticOnly) {
    status = 'needs_more_evidence';
    summary = 'Your principle looks sound, with an arithmetic slip. Re-check the calculation step by step.';
  } else {
    status = 'needs_more_evidence';
    summary = 'More independent evidence is needed before diagnosing a specific misconception.';
  }

  return {
    concept,
    conceptLabel,
    status,
    classifications,
    hypotheses,
    summary,
    assistedRetrySucceeded,
    independentTransferSucceeded,
    failedTransferAfterAssistedRetry,
    recommendedExperiment:
      status === 'demonstrated' ? null : getCounterfactualRecommendation(lab, concept),
  };
}
