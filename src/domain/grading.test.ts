import { describe, it, expect } from 'vitest';
import { gradeAttempt, summarizeConceptEvidence, computePairedGainPoints } from './grading';
import { asAttemptId, asBranchId, asItemId, asRunId, type AssessmentItem, type AttemptRecord } from './types';

const sampleItem: AssessmentItem = {
  id: asItemId('sal-a-tot-1'),
  lab: 'salary',
  concept: 'equal_horizon_total',
  conceptLabel: 'Equal-horizon total',
  prompt: '8 boxes × 15 labels',
  unit: 'labels',
  options: ['15', '105', '120', '23'],
  key: '120',
  reasons: {
    r_mult: 'Multiply groups by items per group across all boxes.',
    r_one: 'Use the size of one box.',
    r_off: 'Count one fewer box than given.',
    r_add: 'Add the two numbers together.',
  },
  correctReason: 'r_mult',
  misconceptionByReason: {
    r_one: 'single_period',
    r_off: 'off_by_one',
    r_add: 'add_not_multiply',
  },
  worked: '8 × 15 = 120 labels.',
  form: 'A',
};

function makeAttempt(partial: Partial<AttemptRecord>): AttemptRecord {
  return {
    id: asAttemptId('att-1'),
    runId: asRunId('run-1'),
    branchId: asBranchId('br-1'),
    itemId: sampleItem.id,
    concept: 'equal_horizon_total',
    stage: 'baseline',
    answer: '120',
    rationaleId: 'r_mult',
    confidence: 2,
    unsure: false,
    correctAnswer: true,
    correctRationale: true,
    score: 1,
    misconceptionCode: null,
    ordinal: 1,
    assisted: false,
    at: '2026-12-26T00:00:00.000Z',
    ...partial,
  };
}

describe('Evidence protocol grading', () => {
  it('awards 1 only when both value and rationale are correct', () => {
    const res = gradeAttempt(sampleItem, '120', 'r_mult', false);
    expect(res.score).toBe(1);
    expect(res.needsProbe).toBe(false);
  });

  it('triggers probe when answer is right but rationale is wrong', () => {
    const res = gradeAttempt(sampleItem, '120', 'r_one', false);
    expect(res.score).toBe(0);
    expect(res.needsProbe).toBe(true);
    expect(res.misconceptionCode).toBe('single_period');
  });

  it('flags arithmetic slip when principle is right but value is wrong', () => {
    const res = gradeAttempt(sampleItem, '105', 'r_mult', false);
    expect(res.score).toBe(0);
    expect(res.misconceptionCode).toBe('arithmetic_slip');
  });

  it('reports misconception label only after 2 consistent errors', () => {
    const one = summarizeConceptEvidence('equal_horizon_total', 'Equal-horizon total', [
      makeAttempt({ score: 0, misconceptionCode: 'single_period' }),
      makeAttempt({ id: asAttemptId('att-2'), score: 0, misconceptionCode: 'off_by_one' }),
    ]);
    expect(one.status).toBe('Needs practice');
    expect(one.diagnosis).toBe('More evidence needed');

    const two = summarizeConceptEvidence('equal_horizon_total', 'Equal-horizon total', [
      makeAttempt({ score: 0, misconceptionCode: 'single_period' }),
      makeAttempt({ id: asAttemptId('att-2'), score: 0, misconceptionCode: 'single_period' }),
    ]);
    expect(two.diagnosis).toContain('different time periods');
  });

  it('computes paired gain only when baseline and transfer are complete', () => {
    const pre = [1, 0, 0, 0].map((s, i) =>
      makeAttempt({ id: asAttemptId(`pre-${i}`), stage: 'baseline', score: s as 0 | 1 })
    );
    const post = [1, 1, 1, 0].map((s, i) =>
      makeAttempt({ id: asAttemptId(`post-${i}`), stage: 'transfer', score: s as 0 | 1 })
    );
    expect(computePairedGainPoints(pre, post, 4)).toBe(50);
    expect(computePairedGainPoints(pre.slice(0, 3), post, 4)).toBeNull();
  });
});
