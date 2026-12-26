import { describe, it, expect } from 'vitest';
import { LAB_ORDER, LAB_PACKAGES } from '@/content';
import { PRACTICE_RETRY_ITEMS } from '@/content/probeBank';
import { buildReasoningTrail, classifyAttempt } from './diagnosis';
import { asAttemptId, asBranchId, asItemId, asRunId, type AttemptRecord } from './types';

function makeAttempt(overrides: Partial<AttemptRecord>): AttemptRecord {
  return {
    id: asAttemptId(`att-${Math.random().toString(36).slice(2, 8)}`),
    runId: asRunId('run-1'),
    branchId: asBranchId('br-1'),
    itemId: asItemId('sal-a-tot-1'),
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
    ...overrides,
  };
}

describe('Phase 10 · Misconception Diagnosis & Assessment Integrity', () => {
  it('Journey 1: correct answer with wrong reasoning flags concealed misconception (ambiguous)', () => {
    const a = makeAttempt({ correctAnswer: true, correctRationale: false, score: 0, misconceptionCode: 'single_period' });
    expect(classifyAttempt(a)).toBe('concealed_misconception');
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', [a]);
    expect(trail.status).toBe('ambiguous');
    expect(trail.hypotheses[0]?.status).toBe('possible');
    expect(trail.recommendedExperiment).not.toBeNull();
  });

  it('Journey 2: wrong answer with right reasoning flags arithmetic slip', () => {
    const a = makeAttempt({ correctAnswer: false, correctRationale: true, score: 0, misconceptionCode: 'arithmetic_slip' });
    expect(classifyAttempt(a)).toBe('arithmetic_error');
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', [a]);
    expect(trail.status).toBe('needs_more_evidence');
    expect(trail.summary).toMatch(/arithmetic slip/i);
  });

  it('Journey 3: two corroborating errors confirm misconception and recommend controlled experiment', () => {
    const attempts = [
      makeAttempt({ stage: 'baseline', correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'single_period' }),
      makeAttempt({ stage: 'transfer', correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'single_period' }),
    ];
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', attempts);
    expect(trail.status).toBe('confirmed_misconception');
    expect(trail.hypotheses[0]?.status).toBe('confirmed');
    expect(trail.hypotheses[0]?.supportingAttempts).toBe(2);
    expect(trail.recommendedExperiment?.forkStep).toBe(1);
  });

  it('Journey 4: conflicting error codes remain needs_more_evidence (no premature diagnosis)', () => {
    const attempts = [
      makeAttempt({ stage: 'baseline', correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'single_period' }),
      makeAttempt({ stage: 'transfer', correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'off_by_one' }),
    ];
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', attempts);
    expect(trail.status).toBe('needs_more_evidence');
    expect(trail.hypotheses.every((h) => h.status === 'possible')).toBe(true);
  });

  it('Journey 5: successful independent transfer marks demonstrated and skips redundant experiment', () => {
    const attempts = [
      makeAttempt({ stage: 'transfer', score: 1 }),
      makeAttempt({ stage: 'transfer', score: 1 }),
    ];
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', attempts);
    expect(trail.status).toBe('demonstrated');
    expect(trail.recommendedExperiment).toBeNull();
  });

  it('Journey 6: flags failed independent transfer after successful assisted retry', () => {
    const attempts = [
      makeAttempt({ stage: 'retry', assisted: true, score: 1 }),
      makeAttempt({ stage: 'transfer', assisted: false, correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'single_period' }),
      makeAttempt({ stage: 'transfer', assisted: false, correctAnswer: false, correctRationale: false, score: 0, misconceptionCode: 'single_period' }),
    ];
    const trail = buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', attempts);
    expect(trail.assistedRetrySucceeded).toBe(true);
    expect(trail.independentTransferSucceeded).toBe(false);
    expect(trail.failedTransferAfterAssistedRetry).toBe(true);
  });

  it('ensures practice/retry bank shares zero item IDs OR normalized prompt text with scored A/B/C forms', () => {
    const practiceIds = new Set(PRACTICE_RETRY_ITEMS.map((i) => i.id));
    const seenPrompts = new Map<string, string>();
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

    for (const pItem of PRACTICE_RETRY_ITEMS) {
      seenPrompts.set(norm(pItem.prompt), pItem.id);
      expect(pItem.options).toContain(pItem.key);
      expect(pItem.correctReason in pItem.reasons).toBe(true);
    }

    for (const labId of LAB_ORDER) {
      const pkg = LAB_PACKAGES[labId];
      for (const item of pkg.items) {
        expect(practiceIds.has(item.id as typeof PRACTICE_RETRY_ITEMS[number]['id'])).toBe(false);
        const key = norm(item.prompt);
        expect(
          seenPrompts.has(key),
          `Duplicate prompt content between ${item.id} and ${seenPrompts.get(key)}`
        ).toBe(false);
        seenPrompts.set(key, item.id);
      }
      // Verify no numeric answer leaks remain in scene predictionPlaceholder
      for (const scene of pkg.scenes) {
        expect(scene.predictionPlaceholder, `${labId} step ${scene.step}`).not.toMatch(/e\.g\.\s*\d+/i);
      }
    }
  });
});
