import { describe, it, expect } from 'vitest';
import { LAB_ORDER, LAB_PACKAGES } from './index';
import { validateLabPackage } from './schema';

describe('Content package validation', () => {
  it('validates all 5 lab packages against strict Zod schema', () => {
    for (const id of LAB_ORDER) {
      const pkg = LAB_PACKAGES[id];
      const result = validateLabPackage(pkg);
      if (!result.ok) {
        console.error(id, result.errors);
      }
      expect(result.ok).toBe(true);
      expect(pkg.scenes.length).toBe(pkg.horizon);
    }
  });

  it('has complete A/B/C banks (≥2 per concept per form) and 1 applied challenge per form for all 5 labs', () => {
    for (const id of LAB_ORDER) {
      const pkg = LAB_PACKAGES[id];
      for (const form of ['A', 'B', 'C'] as const) {
        for (const concept of pkg.concepts) {
          const scored = pkg.items.filter(
            (i) => i.form === form && !i.isApplied && i.concept === concept.id
          );
          expect(scored.length, `${id} form ${form} concept ${concept.id}`).toBeGreaterThanOrEqual(2);
        }
        const applied = pkg.items.filter((i) => i.form === form && i.isApplied);
        expect(applied.length, `${id} form ${form} applied`).toBeGreaterThanOrEqual(1);
      }
    }
  });
});
