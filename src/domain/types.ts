export type RunId = string & { readonly __brand: 'RunId' };
export type BranchId = string & { readonly __brand: 'BranchId' };
export type AttemptId = string & { readonly __brand: 'AttemptId' };
export type CommandId = string & { readonly __brand: 'CommandId' };
export type ItemId = string & { readonly __brand: 'ItemId' };

export const asRunId = (id: string): RunId => id as RunId;
export const asBranchId = (id: string): BranchId => id as BranchId;
export const asAttemptId = (id: string): AttemptId => id as AttemptId;
export const asCommandId = (id: string): CommandId => id as CommandId;
export const asItemId = (id: string): ItemId => id as ItemId;

export type LabId = 'salary' | 'water' | 'news' | 'business' | 'energy';
export type LearningLevel = 'observer' | 'explorer' | 'strategist' | 'architect';
export type RunMode = 'guest' | 'facilitator' | 'demo';
export type RunPhase =
  | 'new'
  | 'baseline'
  | 'step'
  | 'receipt'
  | 'repair'
  | 'transfer'
  | 'report'
  | 'delayed';

export type FormOrder = 'AB' | 'BA';
export type Confidence = 1 | 2 | 3;
export type AttemptStage =
  | 'baseline'
  | 'prediction'
  | 'probe'
  | 'retry'
  | 'transfer'
  | 'delayed';

export const CURRENT_SCHEMA_VERSION = 1;
export const CURRENT_CONTENT_VERSION = '1.0.0';

export interface RunRecord {
  id: RunId;
  lab: LabId;
  contentVersion: string;
  schemaVersion: number;
  mode: RunMode;
  level?: LearningLevel;
  activeBranch: BranchId;
  phase: RunPhase;
  currentStep: number;
  form: FormOrder;
  baselineSkipped: boolean;
  revision: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface BranchRecord {
  id: BranchId;
  runId: RunId;
  parentId: BranchId | null;
  forkStep: number | null;
  choices: number[];
  sourceRevision: number;
  label: string;
  exploratory: boolean;
  createdAt: string;
}

export interface AttemptRecord {
  id: AttemptId;
  runId: RunId;
  branchId: BranchId;
  itemId: ItemId;
  concept: string;
  stage: AttemptStage;
  answer: string | null;
  rationaleId: string | null;
  confidence: Confidence | null;
  unsure: boolean;
  correctAnswer: boolean;
  correctRationale: boolean;
  score: 0 | 1;
  misconceptionCode: string | null;
  ordinal: number;
  assisted: boolean;
  at: string;
}

export interface DraftRecord {
  id: string; // `${branchId}:${step}`
  runId: RunId;
  branchId: BranchId;
  step: number;
  choiceIndex: number | null;
  prediction: string;
  rationaleId: string | null;
  confidence: Confidence | null;
  unsure: boolean;
  updatedAt: string;
}

export interface CommandRecord {
  commandId: CommandId;
  runId: RunId;
  revision: number;
  resultSummary: string;
  at: string;
}

export interface AssessmentItem {
  id: ItemId;
  lab: LabId;
  concept: string;
  conceptLabel: string;
  prompt: string;
  unit: string;
  options: string[];
  key: string;
  reasons: Record<string, string>;
  correctReason: string;
  misconceptionByReason: Record<string, string>;
  worked: string;
  form: 'A' | 'B' | 'C' | 'practice';
  isApplied?: boolean;
  constraintSummary?: string;
}

export interface AppSettings {
  textSize: 'normal' | 'large';
  reducedMotion: boolean;
  highContrast: boolean;
  storageMode: 'local' | 'session';
  explainOptIn: boolean;
  privacyNoticeAccepted: boolean;
}

export interface Lab<State, Choice> {
  id: LabId;
  horizon: number;
  initial(): State;
  choices(step: number): Choice[];
  reduce(state: State, choiceIndex: number, step: number): State;
  metrics(state: State): Record<string, number>;
  explain(before: State, after: State, choiceIndex: number, step: number): string;
  validate(choices: number[]): boolean;
}

export interface ExportBundle {
  schemaVersion: number;
  contentVersion: string;
  exportedAt: string;
  run: RunRecord;
  branches: BranchRecord[];
  attempts: AttemptRecord[];
}
