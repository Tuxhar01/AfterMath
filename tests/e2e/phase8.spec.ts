import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Phase 8 · Accessibility, Delayed Form C & All-Lab Compare', () => {
  test('axe-core finds zero serious or critical violations across core routes', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe-core scan runs in Chromium');
    for (const path of ['/', '/labs', '/history', '/settings', '/demo']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );
      expect(
        severe,
        `Serious/critical axe violations on ${path}: ${severe.map((v) => v.id).join(', ')}`
      ).toEqual([]);
    }
  });

  test('Business lab renders break-even chart and supports fork comparison', async ({ page }) => {
    await page.goto('/labs');
    await page.locator('article').filter({ hasText: 'Campus print shop' }).getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();

    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('0');
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();
    await page.getByRole('button', { name: /^Commit /i }).click();
    await expect(page.getByText(/Receipt ·/i)).toBeVisible();

    await page.getByRole('link', { name: 'Change one decision' }).click();
    await expect(page).toHaveURL(/\/compare/);
    await expect(page.getByText(/break-even view/i)).toBeVisible();
    await expect(page.getByText(/Single-variable experiment/i)).toBeVisible();
  });

  test('Repair view reveals worked explanation and supports assisted retry check', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start exploring' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('24000');
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();
    await page.getByRole('button', { name: /Commit Jan/i }).click();
    await page.getByRole('link', { name: 'Interactive repair' }).click();

    await page.getByRole('button', { name: 'Reveal worked explanation' }).click();
    await expect(page.getByText(/Assisted retry check/i)).toBeVisible();
    await page.locator('input[type="radio"][name="retry-answer"]').nth(2).check();
    await page.locator('input[type="radio"][name="retry-reason"]').first().check();
    await page.getByRole('button', { name: 'Check retry' }).click();
    await expect(page.getByRole('status')).toBeVisible();
  });
});
