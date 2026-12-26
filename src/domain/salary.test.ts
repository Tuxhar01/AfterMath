import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  SALARY_EVENTS,
  SALARY_BASELINE_PATH,
  runSalary,
  forkSalary,
  compareSalaryPaths,
} from './salary';
import { formatINR, formatAxisThousands } from './format';

const golden = JSON.parse(
  readFileSync(resolve(process.cwd(), 'brief/golden.json'), 'utf8')
) as { a: ReturnType<typeof runSalary>; b: ReturnType<typeof runSalary>; c: ReturnType<typeof runSalary> };

describe('Salary v1 domain reducer', () => {
  it('matches brief/golden.json exactly for paths a, b, c', () => {
    const a = runSalary(SALARY_BASELINE_PATH);
    const b = forkSalary(SALARY_BASELINE_PATH, 1, 1);
    const c = forkSalary(SALARY_BASELINE_PATH, 1, 2);

    expect(a).toEqual(golden.a);
    expect(b).toEqual(golden.b);
    expect(c).toEqual(golden.c);

    expect(a[3]?.close).toBe(880_000);
    expect(b[3]?.close).toBe(-420_000);
    expect(c[3]?.close).toBe(1_680_000);

    expect(a[11]?.close).toBe(3_070_000);
    expect(b[11]?.close).toBe(3_370_000);
    expect(c[11]?.close).toBe(5_470_000);
    expect(b[11]!.close - a[11]!.close).toBe(300_000);
    expect(a[0]?.remaining).toBe(2_200_000);
  });

  it('rejects invalid horizons, choices, and forks', () => {
    expect(() => runSalary([-1])).toThrow();
    expect(() => runSalary([3])).toThrow();
    expect(() => runSalary([0.1])).toThrow();
    expect(() => runSalary(new Array(13).fill(0))).toThrow();
    expect(() => forkSalary(SALARY_BASELINE_PATH, 0, 1)).toThrow();
    expect(() => forkSalary(SALARY_BASELINE_PATH, 1, 0)).toThrow();
  });

  it('exhaustively checks all 9,216 full salary paths', () => {
    let count = 0;
    function visit(path: number[]) {
      if (path.length < 12) {
        SALARY_EVENTS[path.length]!.options.forEach((_, idx) => {
          visit([...path, idx]);
        });
        return;
      }
      const rows = runSalary(path);
      count++;
      expect(rows[11]?.remaining).toBe(0);
      for (const r of rows) {
        expect(r.close).toBe(r.open + r.income + r.essentials + r.net + r.recurring);
      }
    }
    visit([]);
    expect(count).toBe(9216);
  });

  it('computes comparison B minus A at month 4 and month 12', () => {
    const alt = [1, ...SALARY_BASELINE_PATH.slice(1)];
    const cmpApr = compareSalaryPaths(SALARY_BASELINE_PATH, alt, 4);
    expect(cmpApr.firstDivergenceMonth).toBe(1);
    expect(cmpApr.deltaClosePaise).toBe(-1_300_000);
    expect(cmpApr.differences).toEqual([1]);

    const cmpDec = compareSalaryPaths(SALARY_BASELINE_PATH, alt, 12);
    expect(cmpDec.deltaClosePaise).toBe(300_000);
    expect(cmpDec.differences).toEqual([1]);
  });

  it('formats INR with exact sign, Indian grouping, and nonzero paise', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(880_000)).toBe('₹8,800');
    expect(formatINR(-420_000)).toBe('−₹4,200');
    expect(formatINR(300_000, { showPlus: true })).toBe('+₹3,000');
    expect(formatINR(1234567)).toBe('₹12,345.67');
    expect(formatINR(-1234505)).toBe('−₹12,345.05');
    expect(formatAxisThousands(-600_000)).toBe('−6');
    expect(formatAxisThousands(0)).toBe('0');
  });
});
