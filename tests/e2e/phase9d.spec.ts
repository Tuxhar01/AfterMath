import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Phase 9D · Remaining Screens, Visuals & Accessibility', () => {
  test('captures & axe-scans repair, transfer, report, delayed, and all 4 additional lab workspaces', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Full visual/axe sweep runs in Chromium');
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });

    const labs = [
      { key: 'water', title: 'Campus water tank' },
      { key: 'news', title: 'Newsroom filter' },
      { key: 'business', title: 'Campus print shop' },
      { key: 'energy', title: 'Grid load profile' },
    ];

    for (const lab of labs) {
      await page.goto('/labs');
      await page.locator('article.lab-card').filter({ hasText: lab.title }).getByRole('button', { name: 'Start lab' }).click();
      await page.getByRole('button', { name: 'Skip baseline' }).click();
      await expect(page).toHaveURL(/\/step\/1/);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `evidence/phase9d/workspace-${lab.key}-1440.png`, fullPage: true });
      const res = await new AxeBuilder({ page }).analyze();
      const severe = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(severe, `${lab.key} workspace axe`).toEqual([]);
    }

    // Complete Salary Step 1 -> Repair -> Transfer -> Report -> Delayed
    await page.goto('/labs');
    await page.locator('article.labs-featured').getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await expect(page).toHaveURL(/\/step\/1/);
    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('24000');
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();
    await page.getByRole('button', { name: /Commit Jan/i }).click();
    await expect(page.getByText(/Receipt · Jan/i)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'evidence/phase9d/workspace-salary-post-top-1440.png', fullPage: true });

    // Repair screen
    await page.getByRole('link', { name: 'Interactive repair' }).click();
    await page.getByRole('button', { name: 'Reveal worked explanation' }).click();
    await expect(page.getByText(/Assisted retry check/i)).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: 'evidence/phase9d/repair-1440.png', fullPage: true });
    const repairAxe = await new AxeBuilder({ page }).analyze();
    expect(repairAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // Extract runId from URL
    const runId = page.url().split('/run/')[1]!.split('/')[0]!;

    // Transfer screen
    await page.goto(`/run/${runId}/transfer`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'evidence/phase9d/transfer-1440.png', fullPage: true });
    const transferAxe = await new AxeBuilder({ page }).analyze();
    expect(transferAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // Delayed Form C screen
    await page.goto(`/run/${runId}/delayed`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'evidence/phase9d/delayed-1440.png', fullPage: true });
    const delayedAxe = await new AxeBuilder({ page }).analyze();
    expect(delayedAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);

    // Report screen
    await page.goto(`/run/${runId}/report`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'evidence/phase9d/report-1440.png', fullPage: true });
    const reportAxe = await new AxeBuilder({ page }).analyze();
    expect(reportAxe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
