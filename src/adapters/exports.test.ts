import { describe, it, expect } from 'vitest';
import { escapeCsvCell, formatCSV, sanitizeCsvCell } from './exports';

describe('CSV export formula-injection protection', () => {
  it('neutralizes formula prefixes including leading whitespace and control chars', () => {
    expect(sanitizeCsvCell('=1+1')).toBe("'=1+1");
    expect(sanitizeCsvCell('  =SUM(A1:A2)')).toBe("'  =SUM(A1:A2)");
    expect(sanitizeCsvCell('\t+cmd')).toBe("'\t+cmd");
    expect(sanitizeCsvCell('\r@foo')).toBe("'\r@foo");
    expect(sanitizeCsvCell('-cmd|calc')).toBe("'-cmd|calc");
    expect(sanitizeCsvCell('\x00=1')).toBe("'\x00=1");
  });

  it('preserves legitimate numbers, negative numbers, and Unicode currency', () => {
    expect(sanitizeCsvCell(-100)).toBe('-100');
    expect(sanitizeCsvCell('-42.5')).toBe('-42.5');
    expect(sanitizeCsvCell('₹30,700')).toBe('₹30,700');
    expect(sanitizeCsvCell('−₹4,200')).toBe('−₹4,200'); // Unicode minus U+2212
  });

  it('escapes commas, quotes, and newlines properly after sanitization', () => {
    expect(escapeCsvCell('=SUM(A1,B1)')).toBe('"\'=SUM(A1,B1)"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    const csv = formatCSV(['id', 'note'], [['P01', '=1+1']]);
    expect(csv).toBe("id,note\nP01,'=1+1");
  });
});
