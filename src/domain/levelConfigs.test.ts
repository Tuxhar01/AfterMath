import { describe, it, expect } from 'vitest';
import { LEVEL_ORDER } from './levels';
import {
  runBusinessForLevel,
  runEnergyForLevel,
  runNewsForLevel,
  runSalaryForLevel,
  runWaterForLevel,
} from './levelConfigs';
import { runSalary } from './salary';
import { runBusiness, runEnergy, runNews, runWater } from './labs';

describe('Genuine 4-level engine parameter differentiation across all 5 labs', () => {
  it('Explorer level matches the canonical baseline engines identically', () => {
    expect(runSalaryForLevel([0, 0, 0, 0], 'explorer').map((r) => r.close)).toEqual(
      runSalary([0, 0, 0, 0]).map((r) => r.close)
    );
    expect(runWaterForLevel([0, 0, 0, 0], 'explorer')).toEqual(runWater([0, 0, 0, 0]));
    expect(runNewsForLevel([0, 1, 1, 1], 'explorer')).toEqual(runNews([0, 1, 1, 1]));
    expect(runBusinessForLevel([0, 0, 0, 0], 'explorer')).toEqual(runBusiness([0, 0, 0, 0]));
    expect(runEnergyForLevel([0, 0, 0, 0], 'explorer')).toEqual(runEnergy([0, 0, 0, 0]));
  });

  it('produces strictly distinct numeric outcomes across all 4 levels for every lab', () => {
    const salCloses = new Set(LEVEL_ORDER.map((l) => runSalaryForLevel([0, 0, 0, 0], l)[3]!.close));
    expect(salCloses.size).toBe(4);

    const watCloses = new Set(LEVEL_ORDER.map((l) => runWaterForLevel([0, 0], l)[1]!.closeL));
    expect(watCloses.size).toBe(4);

    const newsTotals = new Set(LEVEL_ORDER.map((l) => runNewsForLevel([0, 1], l)[1]!.cumulativeFalseFoundTenths));
    expect(newsTotals.size).toBe(4);

    const bizProfits = new Set(LEVEL_ORDER.map((l) => runBusinessForLevel([0, 0], l)[1]!.cumulativeProfitPaise));
    expect(bizProfits.size).toBe(4);

    const engDeliv = new Set(LEVEL_ORDER.map((l) => runEnergyForLevel([0, 0], l)[1]!.cumulativeRequestedKwh));
    expect(engDeliv.size).toBe(4);
  });
});
