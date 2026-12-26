import type { ExportBundle } from '@/domain/types';

const NUMERIC_RE = /^-?\d+(\.\d+)?$/;

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) while preserving
 * legitimate signed numbers (e.g. -100, -42.5) and Unicode currency/text.
 */
export function sanitizeCsvCell(val: string | number): string {
  if (typeof val === 'number') return String(val);
  const s = String(val);
  if (NUMERIC_RE.test(s.trim())) return s;

  // Strip leading whitespace / control characters only for prefix inspection
  // eslint-disable-next-line no-control-regex
  const stripped = s.replace(/^[\s\x00-\x1f\x7f]+/, '');
  const first = stripped.charAt(0);
  if (
    first === '=' ||
    first === '+' ||
    first === '@' ||
    first === '-' ||
    s.startsWith('\t') ||
    s.startsWith('\r')
  ) {
    return `'${s}`;
  }
  return s;
}

export function escapeCsvCell(val: string | number): string {
  const safe = sanitizeCsvCell(val);
  if (safe.includes(',') || safe.includes('"') || safe.includes('\n') || safe.includes('\r')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatCSV(headers: string[], rows: Array<Array<string | number>>): string {
  return [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\n');
}

export function downloadJSON(filename: string, data: ExportBundle): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const csv = formatCSV(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
