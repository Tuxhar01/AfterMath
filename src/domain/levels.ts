import type { AttemptRecord, LabId, LearningLevel, RunRecord } from './types';

export interface LevelDef {
  id: LearningLevel;
  order: 1 | 2 | 3 | 4;
  code: string;
  label: string;
  summary: string;
}

export const LEVEL_ORDER: readonly LearningLevel[] = [
  'observer',
  'explorer',
  'strategist',
  'architect',
];

export const LEVEL_DEFS: Record<LearningLevel, LevelDef> = {
  observer: {
    id: 'observer',
    order: 1,
    code: '01',
    label: 'Observer',
    summary: 'Understand direct consequences and foundational concepts.',
  },
  explorer: {
    id: 'explorer',
    order: 2,
    code: '02',
    label: 'Explorer',
    summary: 'Investigate relationships, comparisons, and trade-offs.',
  },
  strategist: {
    id: 'strategist',
    order: 3,
    code: '03',
    label: 'Strategist',
    summary: 'Evaluate interconnected variables and multi-stage decisions.',
  },
  architect: {
    id: 'architect',
    order: 4,
    code: '04',
    label: 'Architect',
    summary: 'Solve scenarios with uncertainty, competing objectives, and tight constraints.',
  },
};

export interface LabLevelSpec {
  lab: LabId;
  level: LearningLevel;
  focus: string;
  complexityNote: string;
}

export const LAB_LEVEL_MATRIX: Record<LabId, Record<LearningLevel, LabLevelSpec>> = {
  salary: {
    observer: {
      lab: 'salary',
      level: 'observer',
      focus: 'Income, expenses, and basic payment calculations',
      complexityNote: 'Single-period cash inflows and outflows',
    },
    explorer: {
      lab: 'salary',
      level: 'explorer',
      focus: 'Instalments, recurring commitments, and cash flow',
      complexityNote: 'Equal-horizon comparison across 12 months',
    },
    strategist: {
      lab: 'salary',
      level: 'strategist',
      focus: 'Interacting commitments, changing expenses, and shocks',
      complexityNote: 'Overlapping recurring obligations + April bill',
    },
    architect: {
      lab: 'salary',
      level: 'architect',
      focus: 'Multi-period allocation, uncertainty, and competing goals',
      complexityNote: 'Balancing liquidity floors against full-year cost',
    },
  },
  water: {
    observer: {
      lab: 'water',
      level: 'observer',
      focus: 'Capacity, inflow, and consumption',
      complexityNote: 'Direct tank stock updates each day',
    },
    explorer: {
      lab: 'water',
      level: 'explorer',
      focus: 'Overflow, storage, and service trade-offs',
      complexityNote: 'Essential vs garden demand under a 600 L cap',
    },
    strategist: {
      lab: 'water',
      level: 'strategist',
      focus: 'Variable demand, storage buffers, and allocation limits',
      complexityNote: 'Multi-day sequencing through dry spells',
    },
    architect: {
      lab: 'water',
      level: 'architect',
      focus: 'Uncertain rainfall, interconnected supply, and resilience',
      complexityNote: 'Protecting essential campus service under shocks',
    },
  },
  news: {
    observer: {
      lab: 'news',
      level: 'observer',
      focus: 'Basic classification and evidence recognition',
      complexityNote: 'Distinguishing flagged vs unflagged archive items',
    },
    explorer: {
      lab: 'news',
      level: 'explorer',
      focus: 'Precision, recall, and base rates',
      complexityNote: 'Broad vs narrow filter queues in exact tenths',
    },
    strategist: {
      lab: 'news',
      level: 'strategist',
      focus: 'Review budgets, competing filters, and prevalence',
      complexityNote: 'Fixed editor capacity across review rounds',
    },
    architect: {
      lab: 'news',
      level: 'architect',
      focus: 'Uncertain evidence, resource limits, and trade-offs',
      complexityNote: 'Balancing false catches against true-story review',
    },
  },
  business: {
    observer: {
      lab: 'business',
      level: 'observer',
      focus: 'Revenue, expenses, and profit',
      complexityNote: 'Separating register sales from actual profit',
    },
    explorer: {
      lab: 'business',
      level: 'explorer',
      focus: 'Contribution margin, waste, and break-even',
      complexityNote: '25 vs 50 sheet batches without carryover',
    },
    strategist: {
      lab: 'business',
      level: 'strategist',
      focus: 'Variable demand, capacity, and production planning',
      complexityNote: 'Asymmetry of overprinting vs missed sales',
    },
    architect: {
      lab: 'business',
      level: 'architect',
      focus: 'Uncertain demand, competing priorities, and optimization',
      complexityNote: 'Managing cumulative profit across volatile days',
    },
  },
  energy: {
    observer: {
      lab: 'energy',
      level: 'observer',
      focus: 'Energy consumption and available capacity',
      complexityNote: 'Reading hourly base demand against 5 kW limit',
    },
    explorer: {
      lab: 'energy',
      level: 'explorer',
      focus: 'Peak demand, deferred loads, and shortages',
      complexityNote: 'Run now vs defer to backlog across 4 windows',
    },
    strategist: {
      lab: 'energy',
      level: 'strategist',
      focus: 'Scheduling, headroom, and variable load',
      complexityNote: 'Eliminating peak overloads with minimal deferral',
    },
    architect: {
      lab: 'energy',
      level: 'architect',
      focus: 'Uncertain supply, competing priorities, and constraints',
      complexityNote: 'Peak-window resilience vs total daily throughput',
    },
  },
};

export interface LevelRecommendation {
  recommended: LearningLevel;
  basis: 'insufficient_evidence' | 'demonstrated_advance' | 'consolidate';
  reason: string;
}

/**
 * Normalizes pre-11B runs that did not persist a level field.
 * Zero data loss: defaults gracefully to 'explorer'.
 */
export function normalizeRunLevel(level?: LearningLevel): LearningLevel {
  return level && LEVEL_ORDER.includes(level) ? level : 'explorer';
}

/**
 * Genuine structural horizon scoping by level:
 * - Observer isolates direct consequences on a shorter core horizon.
 * - Explorer, Strategist, and Architect run the full horizon with increasing
 *   strategic/uncertainty framing and required transfer checks.
 */
export function getLevelHorizon(lab: LabId, level?: LearningLevel): number {
  const norm = normalizeRunLevel(level);
  if (norm === 'observer') {
    return lab === 'salary' ? 4 : 2;
  }
  return lab === 'salary' ? 12 : 4;
}

/**
 * Pure adaptive level recommender grounded strictly in independent first-attempt
 * transfer evidence (never speed, XP, age, or decision preferences).
 * Never locks any level — learners can always choose or revisit any level.
 */
export function recommendLevelForLab(
  lab: LabId,
  runs: readonly RunRecord[],
  attempts: readonly AttemptRecord[]
): LevelRecommendation {
  const labRuns = runs.filter((r) => r.lab === lab);
  if (labRuns.length === 0) {
    return {
      recommended: 'observer',
      basis: 'insufficient_evidence',
      reason: 'No independent evidence for this lab yet. Start at Observer or choose any level freely.',
    };
  }

  const runIds = new Set(labRuns.map((r) => r.id));
  const independentTransfer = attempts.filter(
    (a) => runIds.has(a.runId) && a.stage === 'transfer' && !a.assisted
  );

  if (independentTransfer.length < 2) {
    return {
      recommended: 'explorer',
      basis: 'insufficient_evidence',
      reason: 'More independent transfer evidence is needed before recommending a higher level.',
    };
  }

  const correct = independentTransfer.reduce((s, a) => s + a.score, 0);
  const ratio = correct / independentTransfer.length;
  const highestAttemptedIdx = Math.max(
    ...labRuns.map((r) => LEVEL_ORDER.indexOf(normalizeRunLevel(r.level)))
  );

  if (ratio >= 0.8) {
    const nextIdx = Math.min(LEVEL_ORDER.length - 1, highestAttemptedIdx + 1);
    const nextLevel = LEVEL_ORDER[nextIdx]!;
    return {
      recommended: nextLevel,
      basis: 'demonstrated_advance',
      reason: `Independent transfer evidence (${correct}/${independentTransfer.length}) supports exploring ${LEVEL_DEFS[nextLevel].label}.`,
    };
  }

  const currentLevel = LEVEL_ORDER[Math.max(0, highestAttemptedIdx)]!;
  return {
    recommended: currentLevel,
    basis: 'consolidate',
    reason: `Mixed independent evidence (${correct}/${independentTransfer.length}). Consolidating at ${LEVEL_DEFS[currentLevel].label} or revisiting an earlier level is recommended.`,
  };
}
