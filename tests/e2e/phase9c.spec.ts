import { test, expect } from '@playwright/test';

test.describe('Phase 9C · Internal Product Experience Visual Verification', () => {
  test('captures redesigned internal screens across desktop, tablet, and mobile', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Screenshot capture runs in Chromium');
    test.setTimeout(90_000);

    // 1. Scenario library (Labs)
    for (const w of [1440, 1366, 1024, 820, 390, 320]) {
      await page.setViewportSize({ width: w, height: w >= 1024 ? 900 : 844 });
      await page.goto('/labs');
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Overflow on /labs at ${w}px`).toBe(false);
      if (w === 1440 || w === 390) {
        await page.screenshot({ path: `evidence/phase9c/labs-${w}.png`, fullPage: true });
      }
    }

    // 2. 3-Zone Simulation Workspace (First Salary) — pre & post commit
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/labs');
    await page.locator('article.labs-featured').getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await expect(page).toHaveURL(/\/step\/1/);
    await page.screenshot({ path: 'evidence/phase9c/workspace-salary-pre-1440.png', fullPage: true });

    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('24000');
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();
    await page.getByRole('button', { name: /Commit Jan/i }).click();
    await expect(page.getByText(/Receipt · Jan/i)).toBeVisible();
    await page.screenshot({ path: 'evidence/phase9c/workspace-salary-post-1440.png', fullPage: true });

    // Mobile workspace capture
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: 'evidence/phase9c/workspace-salary-390.png', fullPage: true });

    // 3. Counterfactual Comparison Studio (/demo)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demo');
    await expect(page.getByText('−₹13,000')).toBeVisible();
    await page.screenshot({ path: 'evidence/phase9c/compare-studio-1440.png', fullPage: true });

    // 4. History & Settings
    await page.goto('/history');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'evidence/phase9c/history-1440.png', fullPage: true });

    await page.goto('/settings');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'evidence/phase9c/settings-1440.png', fullPage: true });
  });
});
