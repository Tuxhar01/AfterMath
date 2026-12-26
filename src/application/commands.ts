import { db, isQuotaError, memoryStore } from '@/adapters/db';
import { getLabPackage } from '@/content';
import { gradeAttempt } from '@/domain/grading';
import {
  CURRENT_CONTENT_VERSION,
  CURRENT_SCHEMA_VERSION,
  asAttemptId,
  asBranchId,
  asCommandId,
  asRunId,
  type AssessmentItem,
  type AttemptRecord,
  type AttemptStage,
  type BranchRecord,
  type Confidence,
  type DraftRecord,
  type ExportBundle,
  type FormOrder,
  type LabId,
  type LearningLevel,
  type RunMode,
  type RunRecord,
} from '@/domain/types';

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function nowISO(): string {
  return new Date().toISOString();
}

function shouldUseMemoryOnly(mode: RunMode, storageMode: 'local' | 'session'): boolean {
  return mode === 'demo' || storageMode === 'session' || typeof indexedDB === 'undefined';
}

export async function createRun(options: {
  lab: LabId;
  mode?: RunMode;
  level?: LearningLevel;
  storageMode?: 'local' | 'session';
  formOrder?: FormOrder;
}): Promise<{ run: RunRecord; branch: BranchRecord }> {
  const mode = options.mode ?? 'guest';
  const level: LearningLevel = options.level ?? 'explorer';
  const storageMode = options.storageMode ?? 'local';
  const runId = asRunId(makeId(mode === 'demo' ? 'demo' : 'run'));
  const branchId = asBranchId(makeId('br'));
  const ts = nowISO();
  const form: FormOrder = options.formOrder ?? (Math.random() < 0.5 ? 'AB' : 'BA');

  const run: RunRecord = {
    id: runId,
    lab: options.lab,
    contentVersion: CURRENT_CONTENT_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    mode,
    level,
    activeBranch: branchId,
    phase: 'baseline',
    currentStep: 1,
    form,
    baselineSkipped: false,
    revision: 0,
    createdAt: ts,
    updatedAt: ts,
  };

  const branch: BranchRecord = {
    id: branchId,
    runId,
    parentId: null,
    forkStep: null,
    choices: [],
    sourceRevision: 0,
    label: 'Original path',
    exploratory: false,
    createdAt: ts,
  };

  if (shouldUseMemoryOnly(mode, storageMode)) {
    memoryStore.runs.set(run.id, run);
    memoryStore.branches.set(branch.id, branch);
    return { run, branch };
  }

  try {
    await db.transaction('rw', [db.runs, db.branches], async () => {
      await db.runs.put(run);
      await db.branches.put(branch);
    });
  } catch (err) {
    memoryStore.runs.set(run.id, run);
    memoryStore.branches.set(branch.id, branch);
    if (isQuotaError(err)) {
      memoryStore.saveError = 'Changes haven’t been saved — browser storage is full.';
    }
  }

  return { run, branch };
}

/**
 * Isolated guided demo run seeded through Month 3 of Salary, ready for Month 4.
 * Never persisted in real guest evidence tables.
 */
export async function createDemoRun(): Promise<{ run: RunRecord; branch: BranchRecord }> {
  const runId = asRunId('demo_guided_salary');
  const branchId = asBranchId('demo_br_original');
  const ts = nowISO();
  const run: RunRecord = {
    id: runId,
    lab: 'salary',
    contentVersion: CURRENT_CONTENT_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    mode: 'demo',
    activeBranch: branchId,
    phase: 'step',
    currentStep: 4,
    form: 'AB',
    baselineSkipped: true,
    revision: 3,
    createdAt: ts,
    updatedAt: ts,
  };
  const branch: BranchRecord = {
    id: branchId,
    runId,
    parentId: null,
    forkStep: null,
    choices: [0, 0, 0], // Jan: 12 instalments, Feb: Pass, Mar: Verify independently
    sourceRevision: 0,
    label: 'Guided example (A)',
    exploratory: false,
    createdAt: ts,
  };
  memoryStore.runs.set(run.id, run);
  memoryStore.branches.set(branch.id, branch);
  return { run, branch };
}

export async function loadRunBundle(runId: string): Promise<{
  run: RunRecord;
  branches: BranchRecord[];
  attempts: AttemptRecord[];
  drafts: DraftRecord[];
} | null> {
  const memRun = memoryStore.runs.get(runId);
  if (memRun) {
    const branches = [...memoryStore.branches.values()].filter((b) => b.runId === runId);
    const attempts = [...memoryStore.attempts.values()].filter((a) => a.runId === runId);
    const drafts = [...memoryStore.drafts.values()].filter((d) => d.runId === runId);
    return { run: memRun, branches, attempts, drafts };
  }

  try {
    const run = await db.runs.get(runId);
    if (!run) return null;
    const [branches, attempts, drafts] = await Promise.all([
      db.branches.where('runId').equals(runId).toArray(),
      db.attempts.where('runId').equals(runId).toArray(),
      db.drafts.where('runId').equals(runId).toArray(),
    ]);
    return { run, branches, attempts, drafts };
  } catch {
    return null;
  }
}

export async function listAllRuns(): Promise<RunRecord[]> {
  const map = new Map<string, RunRecord>();
  try {
    const rows = await db.runs.toArray();
    for (const r of rows) map.set(r.id, r);
  } catch {
    // Ignore DB read failure and show memory runs
  }
  for (const r of memoryStore.runs.values()) {
    if (r.mode !== 'demo') map.set(r.id, r);
  }
  return [...map.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveDraft(draft: DraftRecord, runMode: RunMode, storageMode: 'local' | 'session'): Promise<void> {
  if (shouldUseMemoryOnly(runMode, storageMode)) {
    memoryStore.drafts.set(draft.id, draft);
    return;
  }
  try {
    await db.drafts.put(draft);
  } catch (err) {
    memoryStore.drafts.set(draft.id, draft);
    if (isQuotaError(err)) {
      memoryStore.saveError = 'Changes haven’t been saved — browser storage is full.';
    }
  }
}

export async function getDraft(branchId: string, step: number): Promise<DraftRecord | null> {
  const id = `${branchId}:${step}`;
  const mem = memoryStore.drafts.get(id);
  if (mem) return mem;
  try {
    return (await db.drafts.get(id)) ?? null;
  } catch {
    return null;
  }
}

export async function skipBaseline(
  runId: string,
  expectedRevision: number,
  storageMode: 'local' | 'session'
): Promise<RunRecord> {
  const bundle = await loadRunBundle(runId);
  if (!bundle) throw new Error('Run not found');
  if (bundle.run.revision !== expectedRevision) {
    throw new Error('Stale revision — please reload the latest state.');
  }
  const updated: RunRecord = {
    ...bundle.run,
    baselineSkipped: true,
    phase: 'step',
    currentStep: 1,
    revision: bundle.run.revision + 1,
    updatedAt: nowISO(),
  };

  if (shouldUseMemoryOnly(updated.mode, storageMode) || memoryStore.runs.has(runId)) {
    memoryStore.runs.set(runId, updated);
    return updated;
  }
  await db.runs.put(updated);
  return updated;
}

export async function recordAssessmentAttempt(options: {
  runId: string;
  item: AssessmentItem;
  stage: AttemptStage;
  answer: string | null;
  rationaleId: string | null;
  confidence: Confidence | null;
  unsure: boolean;
  assisted?: boolean;
  storageMode: 'local' | 'session';
}): Promise<AttemptRecord> {
  const bundle = await loadRunBundle(options.runId);
  if (!bundle) throw new Error('Run not found');

  const grade = gradeAttempt(options.item, options.answer, options.rationaleId, options.unsure);
  const existingForItem = bundle.attempts.filter(
    (a) => a.itemId === options.item.id && a.stage === options.stage
  );
  const attempt: AttemptRecord = {
    id: asAttemptId(makeId('att')),
    runId: bundle.run.id,
    branchId: bundle.run.activeBranch,
    itemId: options.item.id,
    concept: options.item.concept,
    stage: options.stage,
    answer: options.unsure ? null : options.answer,
    rationaleId: options.unsure ? null : options.rationaleId,
    confidence: options.confidence,
    unsure: options.unsure,
    correctAnswer: grade.correctAnswer,
    correctRationale: grade.correctRationale,
    score: grade.score,
    misconceptionCode: grade.misconceptionCode,
    ordinal: existingForItem.length + 1,
    assisted: options.assisted ?? existingForItem.length > 0,
    at: nowISO(),
  };

  if (shouldUseMemoryOnly(bundle.run.mode, options.storageMode) || memoryStore.runs.has(options.runId)) {
    memoryStore.attempts.set(attempt.id, attempt);
    return attempt;
  }

  try {
    await db.attempts.put(attempt);
  } catch (err) {
    memoryStore.attempts.set(attempt.id, attempt);
    if (isQuotaError(err)) {
      memoryStore.saveError = 'Changes haven’t been saved — browser storage is full.';
    }
  }
  return attempt;
}

export async function updateRunPhase(
  runId: string,
  patch: Partial<Pick<RunRecord, 'phase' | 'currentStep' | 'completedAt' | 'activeBranch'>>,
  storageMode: 'local' | 'session'
): Promise<RunRecord> {
  const bundle = await loadRunBundle(runId);
  if (!bundle) throw new Error('Run not found');
  const updated: RunRecord = {
    ...bundle.run,
    ...patch,
    revision: bundle.run.revision + 1,
    updatedAt: nowISO(),
  };
  if (shouldUseMemoryOnly(updated.mode, storageMode) || memoryStore.runs.has(runId)) {
    memoryStore.runs.set(runId, updated);
    return updated;
  }
  await db.runs.put(updated);
  return updated;
}

/**
 * Atomic transactional commit with command UUID idempotency and revision check.
 */
export async function commitStepDecision(options: {
  commandId: string;
  runId: string;
  branchId: string;
  expectedRevision: number;
  step: number;
  choiceIndex: number;
  prediction: string;
  rationaleId: string | null;
  confidence: Confidence | null;
  unsure: boolean;
  storageMode: 'local' | 'session';
}): Promise<{ run: RunRecord; branch: BranchRecord; duplicate: boolean }> {
  const bundle = await loadRunBundle(options.runId);
  if (!bundle) throw new Error('Run not found');
  const activeBranch = bundle.branches.find((b) => b.id === options.branchId);
  if (!activeBranch) throw new Error('Branch not found');

  const pkg = getLabPackage(bundle.run.lab);
  const scene = pkg.scenes[options.step - 1];
  if (!scene) throw new Error('Invalid step');
  if (options.choiceIndex < 0 || options.choiceIndex >= scene.options.length) {
    throw new Error('Invalid choice index');
  }

  // Idempotency check
  const existingCmd =
    memoryStore.commands.get(options.commandId) ??
    (await db.commands.get(options.commandId).catch(() => undefined));
  if (existingCmd) {
    return { run: bundle.run, branch: activeBranch, duplicate: true };
  }

  if (bundle.run.revision !== options.expectedRevision) {
    throw new Error('Stale revision — another tab updated this run. Please reload.');
  }

  const ts = nowISO();
  const nextChoices = activeBranch.choices.slice(0, options.step - 1);
  nextChoices[options.step - 1] = options.choiceIndex;

  const updatedBranch: BranchRecord = {
    ...activeBranch,
    choices: nextChoices,
  };

  const updatedRun: RunRecord = {
    ...bundle.run,
    phase: 'receipt',
    currentStep: options.step,
    revision: bundle.run.revision + 1,
    updatedAt: ts,
  };

  const attempt: AttemptRecord = {
    id: asAttemptId(makeId('pred')),
    runId: updatedRun.id,
    branchId: updatedBranch.id,
    itemId: `${bundle.run.lab}-step-${options.step}` as AttemptRecord['itemId'],
    concept: scene.concept ?? 'reflection',
    stage: 'prediction',
    answer: options.unsure ? null : options.prediction.trim() || null,
    rationaleId: options.unsure ? null : options.rationaleId,
    confidence: options.confidence,
    unsure: options.unsure,
    correctAnswer: false,
    correctRationale: false,
    score: 0,
    misconceptionCode: null,
    ordinal: 1,
    assisted: false,
    at: ts,
  };

  const cmd: { commandId: ReturnType<typeof asCommandId>; runId: RunRecord['id']; revision: number; resultSummary: string; at: string } = {
    commandId: asCommandId(options.commandId),
    runId: updatedRun.id,
    revision: updatedRun.revision,
    resultSummary: `committed step ${options.step} choice ${options.choiceIndex}`,
    at: ts,
  };

  const draftId = `${options.branchId}:${options.step}`;

  if (shouldUseMemoryOnly(updatedRun.mode, options.storageMode) || memoryStore.runs.has(options.runId)) {
    memoryStore.runs.set(updatedRun.id, updatedRun);
    memoryStore.branches.set(updatedBranch.id, updatedBranch);
    memoryStore.attempts.set(attempt.id, attempt);
    memoryStore.commands.set(cmd.commandId, cmd);
    memoryStore.drafts.delete(draftId);
    return { run: updatedRun, branch: updatedBranch, duplicate: false };
  }

  try {
    await db.transaction(
      'rw',
      [db.runs, db.branches, db.attempts, db.commands, db.drafts],
      async () => {
        await db.runs.put(updatedRun);
        await db.branches.put(updatedBranch);
        await db.attempts.put(attempt);
        await db.commands.put(cmd);
        await db.drafts.delete(draftId);
      }
    );
  } catch (err) {
    memoryStore.runs.set(updatedRun.id, updatedRun);
    memoryStore.branches.set(updatedBranch.id, updatedBranch);
    memoryStore.attempts.set(attempt.id, attempt);
    memoryStore.commands.set(cmd.commandId, cmd);
    memoryStore.drafts.delete(draftId);
    if (isQuotaError(err)) {
      memoryStore.saveError = 'Changes haven’t been saved — browser storage is full.';
    }
  }

  return { run: updatedRun, branch: updatedBranch, duplicate: false };
}

/**
 * Forks a committed branch at forkStep with one changed choice.
 * Original branch and attempts remain completely immutable.
 */
export async function forkBranch(options: {
  runId: string;
  parentBranchId: string;
  forkStep: number;
  choiceIndex: number;
  label?: string;
  storageMode: 'local' | 'session';
}): Promise<BranchRecord> {
  const bundle = await loadRunBundle(options.runId);
  if (!bundle) throw new Error('Run not found');
  const parent = bundle.branches.find((b) => b.id === options.parentBranchId);
  if (!parent) throw new Error('Parent branch not found');
  if (options.forkStep < 1 || options.forkStep > parent.choices.length) {
    throw new Error('Cannot fork an uncommitted step');
  }
  const altChoices = parent.choices.slice();
  altChoices[options.forkStep - 1] = options.choiceIndex;

  const pkg = getLabPackage(bundle.run.lab);
  const optLabel = pkg.scenes[options.forkStep - 1]?.options[options.choiceIndex]?.label ?? 'Alternative';

  const branch: BranchRecord = {
    id: asBranchId(makeId('br')),
    runId: bundle.run.id,
    parentId: parent.id,
    forkStep: options.forkStep,
    choices: altChoices,
    sourceRevision: bundle.run.revision,
    label: options.label ?? optLabel,
    exploratory: false,
    createdAt: nowISO(),
  };

  if (shouldUseMemoryOnly(bundle.run.mode, options.storageMode) || memoryStore.runs.has(options.runId)) {
    memoryStore.branches.set(branch.id, branch);
    return branch;
  }

  await db.branches.put(branch);
  return branch;
}

export async function deleteRun(runId: string): Promise<void> {
  memoryStore.runs.delete(runId);
  for (const [k, b] of memoryStore.branches) if (b.runId === runId) memoryStore.branches.delete(k);
  for (const [k, a] of memoryStore.attempts) if (a.runId === runId) memoryStore.attempts.delete(k);
  for (const [k, d] of memoryStore.drafts) if (d.runId === runId) memoryStore.drafts.delete(k);
  for (const [k, c] of memoryStore.commands) if (c.runId === runId) memoryStore.commands.delete(k);

  try {
    await db.transaction(
      'rw',
      [db.runs, db.branches, db.attempts, db.drafts, db.commands],
      async () => {
        await db.runs.delete(runId);
        await db.branches.where('runId').equals(runId).delete();
        await db.attempts.where('runId').equals(runId).delete();
        await db.drafts.where('runId').equals(runId).delete();
        await db.commands.where('runId').equals(runId).delete();
      }
    );
  } catch {
    // Already cleared from memory
  }
}

export async function buildExportBundle(runId: string): Promise<ExportBundle | null> {
  const bundle = await loadRunBundle(runId);
  if (!bundle) return null;
  return {
    schemaVersion: bundle.run.schemaVersion,
    contentVersion: bundle.run.contentVersion,
    exportedAt: nowISO(),
    run: bundle.run,
    branches: bundle.branches,
    attempts: bundle.attempts,
  };
}
