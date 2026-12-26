import { describe, it, expect } from 'vitest';
import { runWater, runNews, runBusiness, runEnergy, WATER_CAPACITY_L, ENERGY_LIMIT_KW } from './labs';
import { formatTenths } from './format';

const all16Paths: number[][] = [];
for (let i = 0; i < 16; i++) {
  all16Paths.push([(i >> 3) & 1, (i >> 2) & 1, (i >> 1) & 1, i & 1]);
}

describe('Four additional labs (all 16 paths each)', () => {
  it('Water: matches fixtures and invariants on all 16 paths', () => {
    const all120 = runWater([0, 0, 0, 0]);
    expect(all120[3]?.closeL).toBe(240);
    expect(all120.reduce((s, r) => s + r.overflowL, 0)).toBe(100);

    const all180 = runWater([1, 1, 1, 1]);
    expect(all180[3]?.closeL).toBe(0);

    for (const path of all16Paths) {
      const rows = runWater(path);
      expect(rows).toHaveLength(4);
      for (const r of rows) {
        expect(r.availableL).toBeLessThanOrEqual(WATER_CAPACITY_L);
        expect(r.closeL).toBe(r.availableL - r.deliveredL);
        expect(r.deliveredL + r.unmetL).toBe(r.requestedL);
        expect(r.closeL).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('News: matches exact tenths fixtures and invariants on all 16 paths', () => {
    const broad20 = runNews([0, 1, 1, 1]);
    expect(broad20[0]?.flaggedTotal).toBe(270);
    expect(broad20[3]?.cumulativeFalseFoundTenths).toBe(540);
    expect(broad20[3]?.cumulativeTrueReviewedTenths).toBe(1080);
    expect(formatTenths(540)).toBe('54');
    expect(formatTenths(1080)).toBe('108');

    for (const path of all16Paths) {
      const rows = runNews(path);
      expect(rows).toHaveLength(4);
      for (const r of rows) {
        expect(Number.isSafeInteger(r.falseFoundTenths)).toBe(true);
        expect(Number.isSafeInteger(r.trueReviewedTenths)).toBe(true);
        expect(r.remainingFlaggedPct).toBeGreaterThanOrEqual(40);
        expect(r.remainingFlaggedPct).toBeLessThanOrEqual(100);
      }
    }
  });

  it('Business: matches fixtures and invariants on all 16 paths', () => {
    const all25 = runBusiness([0, 0, 0, 0]);
    expect(all25[3]?.cumulativeProfitPaise).toBe(-20_000); // -₹200

    for (const path of all16Paths) {
      const rows = runBusiness(path);
      expect(rows).toHaveLength(4);
      for (const r of rows) {
        expect(r.sold + r.waste).toBe(r.prints);
        expect(r.sold + r.missedSales).toBe(r.demand);
        expect(r.profitPaise).toBe(r.revenuePaise - r.variableCostPaise - r.fixedCostPaise);
      }
    }
  });

  it('Energy: matches fixtures and invariants on all 16 paths', () => {
    const allRun = runEnergy([0, 0, 0, 0]);
    expect(allRun[3]?.cumulativeRequestedKwh).toBe(20);
    expect(allRun[3]?.cumulativeDeliveredKwh).toBe(17);
    expect(allRun[3]?.cumulativeUnmetKwh).toBe(3);

    for (const path of all16Paths) {
      const rows = runEnergy(path);
      expect(rows).toHaveLength(4);
      for (const r of rows) {
        expect(r.deliveredKw).toBeLessThanOrEqual(ENERGY_LIMIT_KW);
        expect(r.deliveredKw + r.unmetKw).toBe(r.requestedKw);
        expect(r.deferredCount).toBe(r.jobKw === 0 ? 1 : 0);
      }
    }
  });
});
