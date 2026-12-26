import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  AttemptRecord,
  BranchRecord,
  CommandRecord,
  DraftRecord,
  RunRecord,
} from '@/domain/types';

export const DEFAULT_SETTINGS: AppSettings = {
  textSize: 'normal',
  reducedMotion: false,
  highContrast: false,
  storageMode: 'local',
  explainOptIn: false,
  privacyNoticeAccepted: false,
};

class AftermathDB extends Dexie {
  runs!: Table<RunRecord, string>;
  branches!: Table<BranchRecord, string>;
  attempts!: Table<AttemptRecord, string>;
  drafts!: Table<DraftRecord, string>;
  commands!: Table<CommandRecord, string>;
  meta!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('aftermath_db_v1');
    this.version(1).stores({
      runs: 'id, lab, mode, updatedAt',
      branches: 'id, runId, parentId',
      attempts: 'id, runId, branchId, stage, concept, itemId',
      drafts: 'id, runId, branchId, step',
      commands: 'commandId, runId, revision',
      meta: 'key',
    });
  }
}

export const db = new AftermathDB();

/**
 * In-memory fallback store used for:
 * - Session-only privacy mode
 * - Isolated guided demo runs (never pollute real IndexedDB evidence)
 * - Quota/storage failure recovery so learners never lose work silently
 */
export interface MemoryStore {
  runs: Map<string, RunRecord>;
  branches: Map<string, BranchRecord>;
  attempts: Map<string, AttemptRecord>;
  drafts: Map<string, DraftRecord>;
  commands: Map<string, CommandRecord>;
  saveError: string | null;
}

export const memoryStore: MemoryStore = {
  runs: new Map(),
  branches: new Map(),
  attempts: new Map(),
  drafts: new Map(),
  commands: new Map(),
  saveError: null,
};

export function clearMemoryStore() {
  memoryStore.runs.clear();
  memoryStore.branches.clear();
  memoryStore.attempts.clear();
  memoryStore.drafts.clear();
  memoryStore.commands.clear();
  memoryStore.saveError = null;
}

export function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = (err as { name?: string }).name ?? '';
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED';
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const row = await db.meta.get('settings');
    if (row && row.value && typeof row.value === 'object') {
      return { ...DEFAULT_SETTINGS, ...(row.value as Partial<AppSettings>) };
    }
  } catch {
    // Fall back to defaults when storage is unavailable
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await db.meta.put({ key: 'settings', value: settings });
  } catch (err) {
    if (isQuotaError(err)) {
      memoryStore.saveError = 'Changes haven’t been saved — browser storage is full.';
    }
  }
}

export async function eraseAllLocalData(): Promise<void> {
  clearMemoryStore();
  try {
    await db.transaction(
      'rw',
      [db.runs, db.branches, db.attempts, db.drafts, db.commands, db.meta],
      async () => {
        await Promise.all([
          db.runs.clear(),
          db.branches.clear(),
          db.attempts.clear(),
          db.drafts.clear(),
          db.commands.clear(),
          db.meta.clear(),
        ]);
      }
    );
  } catch {
    // Continue to cache cleanup
  }
  if (typeof caches !== 'undefined') {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
  }
}
