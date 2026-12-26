import { describe, it, expect, beforeEach } from 'vitest';
import { clearMemoryStore } from '@/adapters/db';
import {
  createRun,
  commitStepDecision,
  forkBranch,
  loadRunBundle,
  skipBaseline,
} from './commands';

describe('Application commands & idempotency', () => {
  beforeEach(() => {
    clearMemoryStore();
  });

  it('commits a decision once and ignores duplicate command UUIDs', async () => {
    const { run, branch } = await createRun({
      lab: 'salary',
      storageMode: 'session',
      formOrder: 'AB',
    });
    const r1 = await skipBaseline(run.id, run.revision, 'session');

    const cmdId = 'cmd-unique-123';
    const first = await commitStepDecision({
      commandId: cmdId,
      runId: r1.id,
      branchId: branch.id,
      expectedRevision: r1.revision,
      step: 1,
      choiceIndex: 0,
      prediction: '24000',
      rationaleId: 'r_full_term',
      confidence: 2,
      unsure: false,
      storageMode: 'session',
    });
    expect(first.duplicate).toBe(false);
    expect(first.branch.choices).toEqual([0]);

    const second = await commitStepDecision({
      commandId: cmdId,
      runId: r1.id,
      branchId: branch.id,
      expectedRevision: r1.revision,
      step: 1,
      choiceIndex: 1,
      prediction: '21000',
      rationaleId: 'r_full_term',
      confidence: 2,
      unsure: false,
      storageMode: 'session',
    });
    expect(second.duplicate).toBe(true);
    expect(second.branch.choices).toEqual([0]);

    const bundle = await loadRunBundle(run.id);
    expect(bundle?.attempts.filter((a) => a.stage === 'prediction')).toHaveLength(1);
  });

  it('rejects stale revisions', async () => {
    const { run, branch } = await createRun({
      lab: 'salary',
      storageMode: 'session',
      formOrder: 'AB',
    });
    const r1 = await skipBaseline(run.id, run.revision, 'session');

    await expect(
      commitStepDecision({
        commandId: 'cmd-stale',
        runId: r1.id,
        branchId: branch.id,
        expectedRevision: 0, // stale!
        step: 1,
        choiceIndex: 0,
        prediction: '24000',
        rationaleId: 'r_full_term',
        confidence: 2,
        unsure: false,
        storageMode: 'session',
      })
    ).rejects.toThrow(/Stale revision/);
  });

  it('forks a committed branch without mutating original history or duplicating attempts', async () => {
    const { run, branch } = await createRun({
      lab: 'salary',
      storageMode: 'session',
      formOrder: 'AB',
    });
    const r1 = await skipBaseline(run.id, run.revision, 'session');
    const c1 = await commitStepDecision({
      commandId: 'cmd-1',
      runId: r1.id,
      branchId: branch.id,
      expectedRevision: r1.revision,
      step: 1,
      choiceIndex: 0,
      prediction: '24000',
      rationaleId: 'r_full_term',
      confidence: 2,
      unsure: false,
      storageMode: 'session',
    });

    const alt = await forkBranch({
      runId: r1.id,
      parentBranchId: branch.id,
      forkStep: 1,
      choiceIndex: 1,
      storageMode: 'session',
    });

    expect(alt.choices).toEqual([1]);
    const bundle = await loadRunBundle(run.id);
    const orig = bundle?.branches.find((b) => b.id === branch.id);
    expect(orig?.choices).toEqual([0]);
    expect(bundle?.attempts).toHaveLength(1);
    expect(c1.run.revision).toBe(2);
  });
});
