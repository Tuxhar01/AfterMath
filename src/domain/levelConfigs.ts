import type { LabId, LearningLevel } from './types';
import { SALARY_EVENTS, type SalaryRowDetailed } from './salary';
import type { BusinessRow, EnergyRow, NewsRow, WaterRow } from './labs';

// ─── Level-Specific Engine Configurations (5 Labs × 4 Levels = 20) ───────────

export interface SalaryLevelConfig {
  openingPaise: number;
  incomePaise: number;
  essentialsPaise: number;
  horizon: number;
  minBufferPaise: number;
  conditionLabel: string;
  questionPrefix: string;
}

export const SALARY_LEVEL_CONFIG: Record<LearningLevel, SalaryLevelConfig> = {
  observer: {
    openingPaise: 1_800_000, // ₹18,000
    incomePaise: 3_000_000,
    essentialsPaise: -2_000_000, // -₹20,000 (₹10,000 surplus)
    horizon: 4,
    minBufferPaise: 0,
    conditionLabel: 'Generous ₹10,000 monthly surplus · ₹18,000 opening buffer',
    questionPrefix: '[Observer · Direct cash] ',
  },
  explorer: {
    openingPaise: 1_200_000, // ₹12,000 (canonical brief/salary.mjs fixture)
    incomePaise: 3_000_000,
    essentialsPaise: -2_400_000, // -₹24,000 (₹6,000 surplus)
    horizon: 12,
    minBufferPaise: 0,
    conditionLabel: 'Standard ₹6,000 monthly surplus · ₹12,000 opening buffer',
    questionPrefix: '',
  },
  strategist: {
    openingPaise: 1_000_000, // ₹10,000
    incomePaise: 3_000_000,
    essentialsPaise: -2_500_000, // -₹25,000 (₹5,000 surplus)
    horizon: 12,
    minBufferPaise: 0,
    conditionLabel: 'Tight ₹5,000 monthly surplus · ₹10,000 opening buffer',
    questionPrefix: '[Strategist · Interacting commitments] ',
  },
  architect: {
    openingPaise: 800_000, // ₹8,000
    incomePaise: 2_800_000, // ₹28,000
    essentialsPaise: -2_400_000, // -₹24,000 (₹4,000 surplus)
    horizon: 12,
    minBufferPaise: 200_000, // ₹2,000 target reserve floor
    conditionLabel: 'Compressed ₹4,000 surplus · ₹2,000 target reserve floor',
    questionPrefix: '[Architect · Reserve constraint] ',
  },
};

export function runSalaryForLevel(path: readonly number[], level: LearningLevel): SalaryRowDetailed[] {
  const cfg = SALARY_LEVEL_CONFIG[level];
  let close = cfg.openingPaise;
  let minBalance = cfg.openingPaise;
  const due = new Array<number>(12).fill(0);
  const obligationSpecs: Array<{ sourceMonth: number; label: string; monthlyPaise: number; startIdx: number; endIdx: number }> = [];
  const rows: SalaryRowDetailed[] = [];

  for (let i = 0; i < path.length; i++) {
    const k = path[i]!;
    const event = SALARY_EVENTS[i]!;
    const opt = event.options[k]!;
    const open = close;

    if (opt.months > 0 && opt.monthlyINR !== 0) {
      const monthlyPaise = opt.monthlyINR * 100;
      for (let j = i; j < i + opt.months; j++) {
        due[j] = (due[j] ?? 0) + monthlyPaise;
      }
      obligationSpecs.push({
        sourceMonth: event.month,
        label: opt.label,
        monthlyPaise,
        startIdx: i,
        endIdx: i + opt.months - 1,
      });
    }

    const net = opt.immediateINR * 100;
    const recurring = due[i] ?? 0;
    close = open + cfg.incomePaise + cfg.essentialsPaise + net + recurring;
    minBalance = Math.min(minBalance, close);
    const remainingSum = due.slice(i + 1).reduce((a, b) => a + b, 0);
    const remaining = remainingSum === 0 ? 0 : -remainingSum;

    const activeObligations = obligationSpecs
      .filter((spec) => spec.startIdx <= i && spec.endIdx >= i)
      .map((spec) => {
        const remainingMonths = spec.endIdx - i;
        return {
          sourceMonth: spec.sourceMonth,
          label: spec.label,
          monthlyPaise: spec.monthlyPaise,
          remainingMonths,
          remainingPaise: Math.abs(spec.monthlyPaise) * remainingMonths,
        };
      });

    rows.push({
      month: i + 1,
      label: opt.label,
      open,
      income: cfg.incomePaise,
      essentials: cfg.essentialsPaise,
      net,
      recurring,
      close,
      remaining,
      choiceIndex: k,
      optionId: opt.id,
      activeObligations,
      cumulativeMinBalance: minBalance,
    });
  }
  return rows;
}

// ─── Water ───────────────────────────────────────────────────────────────────

export interface WaterLevelConfig {
  openingL: number;
  capacityL: number;
  inflows: readonly number[];
  essentialL: number;
  gardenL: number;
  horizon: number;
  conditionLabel: string;
}

export const WATER_LEVEL_CONFIG: Record<LearningLevel, WaterLevelConfig> = {
  observer: {
    openingL: 400,
    capacityL: 800,
    inflows: [150, 100, 100, 100],
    essentialL: 100,
    gardenL: 40,
    horizon: 2,
    conditionLabel: '800 L cap · 400 L open · steady rain',
  },
  explorer: {
    openingL: 500,
    capacityL: 600,
    inflows: [200, 0, 80, 40],
    essentialL: 120,
    gardenL: 60,
    horizon: 4,
    conditionLabel: '600 L cap · 500 L open · overflow + dry day',
  },
  strategist: {
    openingL: 420,
    capacityL: 550,
    inflows: [180, 0, 20, 60],
    essentialL: 130,
    gardenL: 60,
    horizon: 4,
    conditionLabel: '550 L cap · 420 L open · rationing required',
  },
  architect: {
    openingL: 350,
    capacityL: 500,
    inflows: [220, 0, 0, 40],
    essentialL: 140,
    gardenL: 70,
    horizon: 4,
    conditionLabel: '500 L cap · 350 L open · two-day drought',
  },
};

export function runWaterForLevel(path: readonly number[], level: LearningLevel): WaterRow[] {
  const cfg = WATER_LEVEL_CONFIG[level];
  let stock = cfg.openingL;
  return path.map((k, i) => {
    const inflowL = cfg.inflows[i] ?? 0;
    const openL = stock;
    const raw = openL + inflowL;
    const overflowL = Math.max(0, raw - cfg.capacityL);
    const availableL = raw - overflowL;
    const requestedL = k === 0 ? cfg.essentialL : cfg.essentialL + cfg.gardenL;
    const gardenRequestedL = k === 0 ? 0 : cfg.gardenL;
    const deliveredL = Math.min(requestedL, availableL);
    const unmetL = requestedL - deliveredL;
    const essDel = Math.min(cfg.essentialL, deliveredL);
    const gardenDeliveredL = Math.max(0, deliveredL - essDel);
    const closeL = availableL - deliveredL;
    stock = closeL;
    return {
      step: i + 1,
      label: k === 0 ? `Essential only (${cfg.essentialL} L)` : `Essential + garden (${cfg.essentialL + cfg.gardenL} L)`,
      openL,
      inflowL,
      overflowL,
      availableL,
      requestedL,
      deliveredL,
      unmetL,
      gardenRequestedL,
      gardenDeliveredL,
      closeL,
    };
  });
}

// ─── News ────────────────────────────────────────────────────────────────────

export interface NewsLevelConfig {
  falseCount: number;
  broadFalse: number;
  broadTrue: number;
  narrowFalse: number;
  narrowTrue: number;
  horizon: number;
  conditionLabel: string;
}

export const NEWS_LEVEL_CONFIG: Record<LearningLevel, NewsLevelConfig> = {
  observer: { falseCount: 200, broadFalse: 180, broadTrue: 160, narrowFalse: 120, narrowTrue: 40, horizon: 2, conditionLabel: '20% base rate (200 false / 800 true)' },
  explorer: { falseCount: 100, broadFalse: 90, broadTrue: 180, narrowFalse: 60, narrowTrue: 45, horizon: 4, conditionLabel: '10% base rate (100 false / 900 true)' },
  strategist: { falseCount: 50, broadFalse: 45, broadTrue: 190, narrowFalse: 30, narrowTrue: 50, horizon: 4, conditionLabel: '5% base rate (50 false / 950 true)' },
  architect: { falseCount: 20, broadFalse: 18, broadTrue: 196, narrowFalse: 12, narrowTrue: 49, horizon: 4, conditionLabel: '2% base rate (20 false / 980 true)' },
};

export function runNewsForLevel(path: readonly number[], level: LearningLevel): NewsRow[] {
  const cfg = NEWS_LEVEL_CONFIG[level];
  let filter: 'broad' | 'narrow' = 'broad';
  let flaggedFalse = cfg.broadFalse;
  let flaggedTrue = cfg.broadTrue;
  let cumFalseTenths = 0;
  let cumTrueTenths = 0;
  let remainingPct = 100;

  return path.map((k, i) => {
    if (i === 0) {
      filter = k === 0 ? 'broad' : 'narrow';
      flaggedFalse = filter === 'broad' ? cfg.broadFalse : cfg.narrowFalse;
      flaggedTrue = filter === 'broad' ? cfg.broadTrue : cfg.narrowTrue;
      return {
        step: 1,
        label: filter === 'broad' ? `Broad filter (${flaggedFalse + flaggedTrue} flagged)` : `Narrow filter (${flaggedFalse + flaggedTrue} flagged)`,
        filter,
        flaggedFalse,
        flaggedTrue,
        flaggedTotal: flaggedFalse + flaggedTrue,
        inspectedPct: 0,
        falseFoundTenths: 0,
        trueReviewedTenths: 0,
        cumulativeFalseFoundTenths: 0,
        cumulativeTrueReviewedTenths: 0,
        remainingFlaggedPct: 100,
      };
    }
    const pct = k === 0 ? 10 : 20;
    const falseFoundTenths = (flaggedFalse * pct) / 10;
    const trueReviewedTenths = (flaggedTrue * pct) / 10;
    cumFalseTenths += falseFoundTenths;
    cumTrueTenths += trueReviewedTenths;
    remainingPct -= pct;
    return {
      step: i + 1,
      label: `Inspect ${pct}% of flagged set`,
      filter,
      flaggedFalse,
      flaggedTrue,
      flaggedTotal: flaggedFalse + flaggedTrue,
      inspectedPct: pct,
      falseFoundTenths,
      trueReviewedTenths,
      cumulativeFalseFoundTenths: cumFalseTenths,
      cumulativeTrueReviewedTenths: cumTrueTenths,
      remainingFlaggedPct: remainingPct,
    };
  });
}

// ─── Business ────────────────────────────────────────────────────────────────

export interface BusinessLevelConfig {
  priceINR: number;
  varCostINR: number;
  fixedCostINR: number;
  demands: readonly number[];
  horizon: number;
  conditionLabel: string;
}

export const BUSINESS_LEVEL_CONFIG: Record<LearningLevel, BusinessLevelConfig> = {
  observer: { priceINR: 12, varCostINR: 5, fixedCostINR: 80, demands: [30, 45, 35, 40], horizon: 2, conditionLabel: '₹12 price · ₹5 var · ₹80 fixed (₹7 margin)' },
  explorer: { priceINR: 10, varCostINR: 6, fixedCostINR: 100, demands: [20, 40, 10, 55], horizon: 4, conditionLabel: '₹10 price · ₹6 var · ₹100 fixed (₹4 margin)' },
  strategist: { priceINR: 10, varCostINR: 7, fixedCostINR: 90, demands: [15, 45, 10, 50], horizon: 4, conditionLabel: '₹10 price · ₹7 var · ₹90 fixed (₹3 margin)' },
  architect: { priceINR: 9, varCostINR: 6, fixedCostINR: 120, demands: [10, 50, 5, 55], horizon: 4, conditionLabel: '₹9 price · ₹6 var · ₹120 fixed (volatile demand)' },
};

export function runBusinessForLevel(path: readonly number[], level: LearningLevel): BusinessRow[] {
  const cfg = BUSINESS_LEVEL_CONFIG[level];
  let cumProfit = 0;
  return path.map((k, i) => {
    const prints = k === 0 ? 25 : 50;
    const demand = cfg.demands[i] ?? 25;
    const sold = Math.min(prints, demand);
    const waste = Math.max(0, prints - demand);
    const missedSales = Math.max(0, demand - prints);
    const revenuePaise = sold * cfg.priceINR * 100;
    const variableCostPaise = prints * cfg.varCostINR * 100;
    const fixedCostPaise = cfg.fixedCostINR * 100;
    const profitPaise = revenuePaise - variableCostPaise - fixedCostPaise;
    cumProfit += profitPaise;
    return {
      step: i + 1,
      label: `Print ${prints} sheets`,
      prints,
      demand,
      sold,
      waste,
      missedSales,
      revenuePaise,
      variableCostPaise,
      fixedCostPaise,
      profitPaise,
      cumulativeProfitPaise: cumProfit,
    };
  });
}

// ─── Energy ──────────────────────────────────────────────────────────────────

export interface EnergyLevelConfig {
  baseKw: readonly number[];
  limitKw: number;
  jobKw: number;
  horizon: number;
  conditionLabel: string;
}

export const ENERGY_LEVEL_CONFIG: Record<LearningLevel, EnergyLevelConfig> = {
  observer: { baseKw: [1, 3, 2, 1], limitKw: 6, jobKw: 2, horizon: 2, conditionLabel: '6 kW ceiling · base [1, 3] kW' },
  explorer: { baseKw: [2, 5, 4, 1], limitKw: 5, jobKw: 2, horizon: 4, conditionLabel: '5 kW ceiling · base [2, 5, 4, 1] kW' },
  strategist: { baseKw: [3, 5, 4, 2], limitKw: 5, jobKw: 2, horizon: 4, conditionLabel: '5 kW ceiling · tight base [3, 5, 4, 2] kW' },
  architect: { baseKw: [3, 5, 4, 3], limitKw: 5, jobKw: 3, horizon: 4, conditionLabel: '5 kW ceiling · 3 kW jobs · stressed [3, 5, 4, 3] kW' },
};

export function runEnergyForLevel(path: readonly number[], level: LearningLevel): EnergyRow[] {
  const cfg = ENERGY_LEVEL_CONFIG[level];
  let cumReq = 0;
  let cumDel = 0;
  let cumUnmet = 0;
  let cumDef = 0;
  return path.map((k, i) => {
    const baseKw = cfg.baseKw[i] ?? 2;
    const runNow = k === 0;
    const jobKw = runNow ? cfg.jobKw : 0;
    const requestedKw = baseKw + jobKw;
    const deliveredKw = Math.min(requestedKw, cfg.limitKw);
    const unmetKw = requestedKw - deliveredKw;
    const deferredCount = runNow ? 0 : 1;
    cumReq += requestedKw;
    cumDel += deliveredKw;
    cumUnmet += unmetKw;
    cumDef += deferredCount;
    return {
      step: i + 1,
      label: runNow ? `Run ${cfg.jobKw} kW job now` : 'Defer job to backlog',
      baseKw,
      jobKw,
      requestedKw,
      deliveredKw,
      unmetKw,
      deferredCount,
      cumulativeRequestedKwh: cumReq,
      cumulativeDeliveredKwh: cumDel,
      cumulativeUnmetKwh: cumUnmet,
      cumulativeDeferred: cumDef,
    };
  });
}

export function getLabConditionLabel(lab: LabId, level: LearningLevel): string {
  switch (lab) {
    case 'salary':
      return SALARY_LEVEL_CONFIG[level].conditionLabel;
    case 'water':
      return WATER_LEVEL_CONFIG[level].conditionLabel;
    case 'news':
      return NEWS_LEVEL_CONFIG[level].conditionLabel;
    case 'business':
      return BUSINESS_LEVEL_CONFIG[level].conditionLabel;
    case 'energy':
      return ENERGY_LEVEL_CONFIG[level].conditionLabel;
  }
}
