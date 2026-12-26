/**
 * Pure typed reducers for the four additional 4-step labs:
 * Water (stock & flow), News (base rates), Business (contribution margin), Energy (peak vs total).
 * All arithmetic uses exact integers (News uses tenths of a story).
 */

// ─── WATER · Stock and flow ──────────────────────────────────────────────────

export const WATER_OPENING_L = 500;
export const WATER_CAPACITY_L = 600;
export const WATER_INFLOWS_L = [200, 0, 80, 40] as const;

export interface WaterRow {
  step: number;
  label: string;
  openL: number;
  inflowL: number;
  overflowL: number;
  availableL: number;
  requestedL: number;
  deliveredL: number;
  unmetL: number;
  gardenRequestedL: number;
  gardenDeliveredL: number;
  closeL: number;
}

export function runWater(path: readonly number[]): WaterRow[] {
  if (!Array.isArray(path) || path.length > 4) throw new Error('invalid horizon');
  let level = WATER_OPENING_L;
  const rows: WaterRow[] = [];
  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    if (k !== 0 && k !== 1) throw new Error('invalid choice');
    const inflowL = WATER_INFLOWS_L[i]!;
    const openL = level;
    const rawLevel = openL + inflowL;
    const overflowL = Math.max(0, rawLevel - WATER_CAPACITY_L);
    const availableL = rawLevel - overflowL;
    const requestedL = k === 0 ? 120 : 180;
    const gardenRequestedL = k === 0 ? 0 : 60;
    const deliveredL = Math.min(requestedL, availableL);
    const unmetL = requestedL - deliveredL;
    const essentialDelivered = Math.min(120, deliveredL);
    const gardenDeliveredL = Math.max(0, deliveredL - essentialDelivered);
    const closeL = availableL - deliveredL;
    level = closeL;
    rows.push({
      step: i + 1,
      label: k === 0 ? 'Essential only (120 L)' : 'Essential + garden (180 L)',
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
    });
  }
  return rows;
}

// ─── NEWS · Base rates ───────────────────────────────────────────────────────
// Archive: 1,000 stories (100 false, 900 true).
// Broad filter flags 90 false + 180 true = 270 flagged (precision 1/3).
// Narrow filter flags 60 false + 45 true = 105 flagged (precision 4/7).
// Steps 2-4 inspect 10% or 20% of the original flagged set per round, without overlap.
// Stored in TENTHS of a story so every value is an exact safe integer.

export const NEWS_TOTAL_STORIES = 1000;
export const NEWS_FALSE_STORIES = 100;
export const NEWS_TRUE_STORIES = 900;

export interface NewsRow {
  step: number;
  label: string;
  filter: 'broad' | 'narrow';
  flaggedFalse: number;
  flaggedTrue: number;
  flaggedTotal: number;
  inspectedPct: number;
  falseFoundTenths: number;
  trueReviewedTenths: number;
  cumulativeFalseFoundTenths: number;
  cumulativeTrueReviewedTenths: number;
  remainingFlaggedPct: number;
}

export function runNews(path: readonly number[]): NewsRow[] {
  if (!Array.isArray(path) || path.length > 4) throw new Error('invalid horizon');
  let filter: 'broad' | 'narrow' = 'broad';
  let flaggedFalse = 90;
  let flaggedTrue = 180;
  let cumFalseTenths = 0;
  let cumTrueTenths = 0;
  let remainingPct = 100;
  const rows: NewsRow[] = [];

  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    if (k !== 0 && k !== 1) throw new Error('invalid choice');

    if (i === 0) {
      filter = k === 0 ? 'broad' : 'narrow';
      flaggedFalse = filter === 'broad' ? 90 : 60;
      flaggedTrue = filter === 'broad' ? 180 : 45;
      rows.push({
        step: 1,
        label: filter === 'broad' ? 'Broad filter (270 flagged)' : 'Narrow filter (105 flagged)',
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
      });
    } else {
      const pct = k === 0 ? 10 : 20;
      // Exact tenths: flaggedCount * pct / 10 (e.g., 90 * 20 / 10 = 180 tenths = 18.0)
      const falseFoundTenths = (flaggedFalse * pct) / 10;
      const trueReviewedTenths = (flaggedTrue * pct) / 10;
      cumFalseTenths += falseFoundTenths;
      cumTrueTenths += trueReviewedTenths;
      remainingPct -= pct;
      rows.push({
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
      });
    }
  }
  return rows;
}

// ─── BUSINESS · Contribution margin ──────────────────────────────────────────
// Price ₹10/sheet, variable cost ₹6/sheet, fixed ₹100/day.
// Demands: [20, 40, 10, 55]. Choices: 25 or 50 prints, no carryover.

export const BUSINESS_PRICE_INR = 10;
export const BUSINESS_VAR_COST_INR = 6;
export const BUSINESS_FIXED_COST_INR = 100;
export const BUSINESS_DEMANDS = [20, 40, 10, 55] as const;

export interface BusinessRow {
  step: number;
  label: string;
  prints: number;
  demand: number;
  sold: number;
  waste: number;
  missedSales: number;
  revenuePaise: number;
  variableCostPaise: number;
  fixedCostPaise: number;
  profitPaise: number;
  cumulativeProfitPaise: number;
}

export function runBusiness(path: readonly number[]): BusinessRow[] {
  if (!Array.isArray(path) || path.length > 4) throw new Error('invalid horizon');
  let cumProfit = 0;
  const rows: BusinessRow[] = [];

  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    if (k !== 0 && k !== 1) throw new Error('invalid choice');
    const prints = k === 0 ? 25 : 50;
    const demand = BUSINESS_DEMANDS[i]!;
    const sold = Math.min(prints, demand);
    const waste = Math.max(0, prints - demand);
    const missedSales = Math.max(0, demand - prints);
    const revenuePaise = sold * BUSINESS_PRICE_INR * 100;
    const variableCostPaise = prints * BUSINESS_VAR_COST_INR * 100;
    const fixedCostPaise = BUSINESS_FIXED_COST_INR * 100;
    const profitPaise = revenuePaise - variableCostPaise - fixedCostPaise;
    cumProfit += profitPaise;

    rows.push({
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
    });
  }
  return rows;
}

// ─── ENERGY · Peak versus total ──────────────────────────────────────────────
// 4 one-hour windows, base demand [2, 5, 4, 1] kW, supply limit 5 kW.
// Choices: Run additional 2 kW load now (0) or Defer to backlog outside windows (1).

export const ENERGY_BASE_KW = [2, 5, 4, 1] as const;
export const ENERGY_LIMIT_KW = 5;
export const ENERGY_JOB_KW = 2;

export interface EnergyRow {
  step: number;
  label: string;
  baseKw: number;
  jobKw: number;
  requestedKw: number;
  deliveredKw: number;
  unmetKw: number;
  deferredCount: number;
  cumulativeRequestedKwh: number;
  cumulativeDeliveredKwh: number;
  cumulativeUnmetKwh: number;
  cumulativeDeferred: number;
}

export function runEnergy(path: readonly number[]): EnergyRow[] {
  if (!Array.isArray(path) || path.length > 4) throw new Error('invalid horizon');
  let cumReq = 0;
  let cumDel = 0;
  let cumUnmet = 0;
  let cumDef = 0;
  const rows: EnergyRow[] = [];

  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    if (k !== 0 && k !== 1) throw new Error('invalid choice');
    const baseKw = ENERGY_BASE_KW[i]!;
    const runNow = k === 0;
    const jobKw = runNow ? ENERGY_JOB_KW : 0;
    const requestedKw = baseKw + jobKw;
    const deliveredKw = Math.min(requestedKw, ENERGY_LIMIT_KW);
    const unmetKw = requestedKw - deliveredKw;
    const deferredCount = runNow ? 0 : 1;
    cumReq += requestedKw;
    cumDel += deliveredKw;
    cumUnmet += unmetKw;
    cumDef += deferredCount;

    rows.push({
      step: i + 1,
      label: runNow ? 'Run 2 kW job now' : 'Defer job to backlog',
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
    });
  }
  return rows;
}
