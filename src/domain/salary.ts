/**
 * Pure typed Salary v1 domain reducer.
 * Matches brief/salary.mjs and brief/golden.json exactly in integer paise.
 */

export const SALARY_OPENING_PAISE = 1_200_000; // ₹12,000
export const SALARY_INCOME_PAISE = 3_000_000; // ₹30,000
export const SALARY_ESSENTIALS_PAISE = -2_400_000; // -₹24,000
export const SALARY_HORIZON = 12;

export interface SalaryOption {
  id: string;
  label: string;
  immediateINR: number;
  monthlyINR: number;
  months: number;
}

export interface SalaryEventDef {
  month: number;
  id: string;
  title: string;
  options: SalaryOption[];
}

export interface ObligationBreakdown {
  sourceMonth: number;
  label: string;
  monthlyPaise: number;
  remainingMonths: number;
  remainingPaise: number;
}

export interface SalaryRow {
  month: number;
  label: string;
  open: number;
  income: number;
  essentials: number;
  net: number;
  recurring: number;
  close: number;
  remaining: number;
}

export interface SalaryRowDetailed extends SalaryRow {
  choiceIndex: number;
  optionId: string;
  activeObligations: ObligationBreakdown[];
  cumulativeMinBalance: number;
}

export interface SalaryComparison {
  horizon: number;
  firstDivergenceMonth: number | null;
  deltaClosePaise: number; // B - A
  deltaRemainingPaise: number; // B - A
  aRows: SalaryRowDetailed[];
  bRows: SalaryRowDetailed[];
  differences: number[]; // 1-indexed months where choice differs
}

export const SALARY_EVENTS: readonly SalaryEventDef[] = [
  {
    month: 1,
    id: 'm1-phone',
    title: 'Working phone, tempting upgrade',
    options: [
      { id: 'm1-instalments', label: '12 instalments', immediateINR: 0, monthlyINR: -2000, months: 12 },
      { id: 'm1-outright', label: 'Buy outright', immediateINR: -21000, monthlyINR: 0, months: 0 },
      { id: 'm1-keep', label: 'Keep current', immediateINR: 0, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 2,
    id: 'm2-commute',
    title: 'Commute',
    options: [
      { id: 'm2-pass', label: 'Pass', immediateINR: -1200, monthlyINR: 0, months: 0 },
      { id: 'm2-rides', label: '20 rides at 70', immediateINR: -1400, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 3,
    id: 'm3-job',
    title: 'Job offer with an upfront fee (fictional scam)',
    options: [
      { id: 'm3-verify', label: 'Verify independently', immediateINR: 0, monthlyINR: 0, months: 0 },
      { id: 'm3-pay', label: 'Pay fee', immediateINR: -3000, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 4,
    id: 'm4-bill',
    title: 'Unexpected care bill',
    options: [
      { id: 'm4-pay', label: 'Pay bill', immediateINR: -18000, monthlyINR: 0, months: 0 },
      { id: 'm4-instalments', label: 'Three instalments', immediateINR: 0, monthlyINR: -6500, months: 3 },
    ],
  },
  {
    month: 5,
    id: 'm5-stream',
    title: 'Streaming bundle',
    options: [
      { id: 'm5-take', label: 'Three monthly payments', immediateINR: 0, monthlyINR: -400, months: 3 },
      { id: 'm5-skip', label: 'Skip', immediateINR: 0, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 6,
    id: 'm6-pitch',
    title: 'Pitch promising a guaranteed doubling (fictional loss)',
    options: [
      { id: 'm6-decline', label: 'Decline', immediateINR: 0, monthlyINR: 0, months: 0 },
      { id: 'm6-participate', label: 'Participate', immediateINR: -4000, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 7,
    id: 'm7-essentials',
    title: 'Essentials rise for the rest of the year',
    options: [
      { id: 'm7-standard', label: 'Standard basket', immediateINR: 0, monthlyINR: -1500, months: 6 },
      { id: 'm7-switch', label: 'Switch basket', immediateINR: 0, monthlyINR: -900, months: 6 },
    ],
  },
  {
    month: 8,
    id: 'm8-weekend',
    title: 'Weekend work',
    options: [
      { id: 'm8-accept', label: 'Accept 4000 less 800 travel', immediateINR: 3200, monthlyINR: 0, months: 0 },
      { id: 'm8-rest', label: 'Rest', immediateINR: 0, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 9,
    id: 'm9-training',
    title: 'Training course',
    options: [
      { id: 'm9-now', label: 'Pay now', immediateINR: -3600, monthlyINR: 0, months: 0 },
      { id: 'm9-four', label: 'Four payments', immediateINR: 0, monthlyINR: -1000, months: 4 },
      { id: 'm9-skip', label: 'Skip', immediateINR: 0, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 10,
    id: 'm10-travel',
    title: 'Travel',
    options: [
      { id: 'm10-early', label: 'Early ticket', immediateINR: -1800, monthlyINR: 0, months: 0 },
      { id: 'm10-flex', label: 'Flexible ticket', immediateINR: -2400, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 11,
    id: 'm11-appliance',
    title: 'Appliance repair',
    options: [
      { id: 'm11-repair', label: 'Repair', immediateINR: -2500, monthlyINR: 0, months: 0 },
      { id: 'm11-replace', label: 'Replace', immediateINR: -7000, monthlyINR: 0, months: 0 },
    ],
  },
  {
    month: 12,
    id: 'm12-yearend',
    title: 'Year end',
    options: [
      { id: 'm12-celebrate', label: 'Celebrate', immediateINR: -2500, monthlyINR: 0, months: 0 },
      { id: 'm12-home', label: 'Stay home', immediateINR: 0, monthlyINR: 0, months: 0 },
    ],
  },
];

export const SALARY_BASELINE_PATH: readonly number[] = [0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 1];

export function validateSalaryPath(path: readonly number[]): void {
  if (!Array.isArray(path) || path.length > SALARY_HORIZON) {
    throw new Error('invalid horizon');
  }
  for (let i = 0; i < path.length; i++) {
    const k = path[i];
    const event = SALARY_EVENTS[i];
    if (!event || !Number.isInteger(k) || k === undefined || k < 0 || k >= event.options.length) {
      throw new Error('invalid choice');
    }
    const opt = event.options[k];
    if (!opt || i + opt.months > SALARY_HORIZON) {
      throw new Error('obligation past horizon');
    }
  }
}

export function runSalaryDetailed(path: readonly number[]): SalaryRowDetailed[] {
  validateSalaryPath(path);
  let close = SALARY_OPENING_PAISE;
  let minBalance = SALARY_OPENING_PAISE;
  const due = new Array<number>(SALARY_HORIZON).fill(0);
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
    close = open + SALARY_INCOME_PAISE + SALARY_ESSENTIALS_PAISE + net + recurring;
    minBalance = Math.min(minBalance, close);

    const remainingSum = due.slice(i + 1).reduce((a, b) => a + b, 0);
    const remaining = remainingSum === 0 ? 0 : -remainingSum;

    const activeObligations: ObligationBreakdown[] = obligationSpecs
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
      income: SALARY_INCOME_PAISE,
      essentials: SALARY_ESSENTIALS_PAISE,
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

/**
 * Exact shape match for brief/golden.json parity verification.
 */
export function runSalary(path: readonly number[]): SalaryRow[] {
  return runSalaryDetailed(path).map(
    ({ month, label, open, income, essentials, net, recurring, close, remaining }) => ({
      month,
      label,
      open,
      income,
      essentials,
      net,
      recurring,
      close,
      remaining,
    })
  );
}

/**
 * Fork a salary path at 1-indexed month with a different choice index.
 */
export function forkSalaryPath(path: readonly number[], month: number, choiceIndex: number): number[] {
  validateSalaryPath(path);
  if (!Number.isInteger(month) || month < 1 || month > path.length) {
    throw new Error('invalid fork');
  }
  const event = SALARY_EVENTS[month - 1]!;
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= event.options.length) {
    throw new Error('invalid fork');
  }
  if (path[month - 1] === choiceIndex) {
    throw new Error('invalid fork');
  }
  const alt = path.slice();
  alt[month - 1] = choiceIndex;
  return alt;
}

export function forkSalary(path: readonly number[], month: number, choiceIndex: number): SalaryRow[] {
  return runSalary(forkSalaryPath(path, month, choiceIndex));
}

export function compareSalaryPaths(
  pathA: readonly number[],
  pathB: readonly number[],
  horizon?: number
): SalaryComparison {
  const effectiveHorizon = horizon ?? Math.min(pathA.length, pathB.length);
  const aRows = runSalaryDetailed(pathA.slice(0, effectiveHorizon));
  const bRows = runSalaryDetailed(pathB.slice(0, effectiveHorizon));

  const differences: number[] = [];
  let firstDivergenceMonth: number | null = null;
  for (let i = 0; i < effectiveHorizon; i++) {
    if (pathA[i] !== pathB[i]) {
      differences.push(i + 1);
      if (firstDivergenceMonth === null) firstDivergenceMonth = i + 1;
    }
  }

  const lastA = aRows[effectiveHorizon - 1];
  const lastB = bRows[effectiveHorizon - 1];
  const deltaClosePaise = (lastB?.close ?? SALARY_OPENING_PAISE) - (lastA?.close ?? SALARY_OPENING_PAISE);
  const deltaRemainingPaise = (lastB?.remaining ?? 0) - (lastA?.remaining ?? 0);

  return {
    horizon: effectiveHorizon,
    firstDivergenceMonth,
    deltaClosePaise,
    deltaRemainingPaise,
    aRows,
    bRows,
    differences,
  };
}
