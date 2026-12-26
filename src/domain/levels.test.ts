import { describe, it, expect } from 'vitest';
import { LAB_ORDER } from '@/content';
import {
  LAB_LEVEL_MATRIX,
  LEVEL_ORDER,
  normalizeRunLevel,
  recommendLevelForLab,
} from './levels';
import { asAttemptId, asBranchId, asItemId, asRunId, type AttemptRecord, type RunRecord } from './types';

const makeRun = (level?: RunRecord['level']): RunRecord => ({
  id: asRunId('run-lvl-1'),
  lab: 'salary',
  contentVersion: '1.0.0',
  schemaVersion: 1,
  mode: 'guest',
  level,
  activeBranch: asBranchId('br-1'),
  phase: 'report',
  currentStep: 12,
  form: 'AB',
  baselineSkipped: false,
  revision: 12,
  createdAt: '2026-12-26T00:00:00.000Z',
  updatedAt: '2026-12-26T00:00:00.000Z',
});

const makeTransferAttempt = (score: 0 | 1, assisted = false, idx = 1): AttemptRecord => ({
  id: asAttemptId(`att-${idx}`),
  runId: asRunId('run-lvl-1'),
  branchId: asBranchId('br-1'),
  itemId: asItemId('sal-b-tot-1'),
  concept: 'equal_horizon_total',
  stage: 'transfer',
  answer: '108',
  rationaleId: 'r_mult',
  confidence: 2,
  unsure: false,
  correctAnswer: score === 1,
  correctRationale: score === 1,
  score,
  misconceptionCode: score === 1 ? null : 'single_period',
  ordinal: 1,
  assisted,
  at: '2026-12-26T00:00:00.000Z',
});

describe('Phase 11B/11C · Four-Level Learning System', () => {
  it('defines all 20 lab-level combinations (5 labs × 4 levels)', () => {
    let count = 0;
    for (const lab of LAB_ORDER) {
      for (const lvl of LEVEL_ORDER) {
        const spec = LAB_LEVEL_MATRIX[lab][lvl];
        expect(spec.lab).toBe(lab);
        expect(spec.level).toBe(lvl);
        expect(spec.focus.length).toBeGreaterThan(5);
        expect(spec.complexityNote.length).toBeGreaterThan(5);
        count++;
      }
    }
    expect(count).toBe(20);
  });

  it('migrates legacy runs without level field to explorer safely', () => {
    expect(normalizeRunLevel(undefined)).toBe('explorer');
    expect(normalizeRunLevel('observer')).toBe('observer');
    expect(normalizeRunLevel('architect')).toBe('architect');
  });

  it('recommends Observer with zero runs and ignores assisted retries', () => {
    expect(recommendLevelForLab('salary', [], []).recommended).toBe('observer');
    const assistedOnly = [makeTransferAttempt(1, true, 1), makeTransferAttempt(1, true, 2)];
    const rec = recommendLevelForLab('salary', [makeRun('explorer')], assistedOnly);
    expect(rec.basis).toBe('insufficient_evidence');
  });

  it('recommends advancing after strong independent transfer and consolidating after mixed evidence', () => {
    const strong = [makeTransferAttempt(1, false, 1), makeTransferAttempt(1, false, 2)];
    const adv = recommendLevelForLab('salary', [makeRun('explorer')], strong);
    expect(adv.basis).toBe('demonstrated_advance');
    expect(adv.recommended).toBe('strategist');

    const mixed = [makeTransferAttempt(1, false, 1), makeTransferAttempt(0, false, 2)];
    const con = recommendLevelForLab('salary', [makeRun('explorer')], mixed);
    expect(con.basis).toBe('consolidate');
    expect(con.recommended).toBe('explorer');
  });
});
