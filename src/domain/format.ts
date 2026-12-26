const MINUS = '−'; // U+2212 true typographic minus

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrPaiseFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const intFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Formats integer paise in Indian numbering with exact sign preservation.
 * Zero is always neutral ("₹0"). Nonzero paise are always shown.
 */
export function formatINR(paise: number, options?: { showPlus?: boolean }): string {
  if (!Number.isSafeInteger(paise)) {
    throw new RangeError(`Expected safe integer paise, received: ${paise}`);
  }
  if (paise === 0) return '₹0';
  const abs = Math.abs(paise);
  const sign = paise < 0 ? MINUS : options?.showPlus ? '+' : '';
  if (abs % 100 === 0) {
    return `${sign}₹${inrWholeFormatter.format(abs / 100)}`;
  }
  return `${sign}₹${inrPaiseFormatter.format(abs / 100)}`;
}

/**
 * Formats integer paise for compact axis labels in thousands (e.g. "24", "0", "−6").
 */
export function formatAxisThousands(paise: number): string {
  const k = paise / 100000;
  if (k === 0) return '0';
  const sign = k < 0 ? MINUS : '';
  return `${sign}${Math.abs(k)}`;
}

/**
 * Formats a signed integer with optional unit.
 */
export function formatSignedInt(value: number, unit = '', showPlus = false): string {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Expected safe integer, received: ${value}`);
  }
  const suffix = unit ? ` ${unit}` : '';
  if (value === 0) return `0${suffix}`;
  const sign = value < 0 ? MINUS : showPlus ? '+' : '';
  return `${sign}${intFormatter.format(Math.abs(value))}${suffix}`;
}

/**
 * Formats tenths of a unit exactly (used by News expected counts to avoid floating-point drift).
 * e.g. 540 tenths -> "54", 545 tenths -> "54.5"
 */
export function formatTenths(tenths: number): string {
  if (!Number.isSafeInteger(tenths)) {
    throw new RangeError(`Expected safe integer tenths, received: ${tenths}`);
  }
  if (tenths === 0) return '0';
  const sign = tenths < 0 ? MINUS : '';
  const abs = Math.abs(tenths);
  if (abs % 10 === 0) return `${sign}${intFormatter.format(abs / 10)}`;
  return `${sign}${intFormatter.format(Math.floor(abs / 10))}.${abs % 10}`;
}

/**
 * Formats a fraction n/d as percentage rounded to nearest integer.
 */
export function formatPercent(numerator: number, denominator: number): string {
  if (denominator === 0) return '0%';
  return `${Math.round((numerator / denominator) * 100)}%`;
}

/**
 * Exact greatest common divisor for rational comparisons.
 */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Compares two exact rationals a1/b1 and a2/b2 (b1, b2 > 0).
 */
export function compareRatio(a1: number, b1: number, a2: number, b2: number): -1 | 0 | 1 {
  const lhs = a1 * b2;
  const rhs = a2 * b1;
  if (lhs < rhs) return -1;
  if (lhs > rhs) return 1;
  return 0;
}

export const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;
