import { test, expect, type Page } from '@playwright/test';

const LEVELS = ['Observer', 'Explorer', 'Strategist', 'Architect'] as const;
const LABS = [
  { name: 'First salary', key: 'salary', selector: 'article.labs-featured', obsHorizon: 4, fullHorizon: 12 },
  { name: 'Campus water tank', key: 'water', selector: 'article.lab-card', obsHorizon: 2, fullHorizon: 4 },
  { name: 'Newsroom filter', key: 'news', selector: 'article.lab-card', obsHorizon: 2, fullHorizon: 4 },
  { name: 'Campus print shop', key: 'business', selector: 'article.lab-card', obsHorizon: 2, fullHorizon: 4 },
  { name: 'Grid load profile', key: 'energy', selector: 'article.lab-card', obsHorizon: 2, fullHorizon: 4 },
] as const;

async function submitTransfer(page: Page, maxItems = 8) {
  for (let i = 0; i < maxItems; i++) {
    if (!page.url().includes('/transfer')) break;
    const firstAnswer = page.locator('input[type="radio"][name$="-answer"]').first();
    await firstAnswer.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (!page.url().includes('/transfer') || (await firstAnswer.count()) === 0) break;
    await firstAnswer.check();
    await page.locator('input[type="radio"][name$="-reason"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();

    const nextBtn = page.getByRole('button', {
      name: /Submit & next|Submit & view evidence report/i,
    });
    const label = (await nextBtn.textContent()) ?? '';
    await nextBtn.click();
    if (/Submit & view evidence report/i.test(label)) {
      await expect(page).toHaveURL(/\/report/);
      break;
    }
    await page.waitForTimeout(40);
  }
}

test.describe('Phase 11BC · All 20 Lab-Level Combinations', () => {
  test('completes all 20 combinations end-to-end from launch through steps, transfer, and report', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', '20-combination full matrix runs in Chromium');
    test.setTimeout(240_000);

    const paramLabelsByLab = new Map<string, Set<string>>();

    for (const lvl of LEVELS) {
      for (const lab of LABS) {
        await page.goto('/labs');
        await page.getByRole('radio', { name: new RegExp(lvl, 'i') }).click();
        const card = lab.selector === 'article.labs-featured'
          ? page.locator('article.labs-featured')
          : page.locator('article.lab-card').filter({ hasText: lab.name });
        await card.getByRole('button', { name: 'Start lab' }).click();
        await page.getByRole('button', { name: 'Skip baseline' }).click();

        const horizon = lvl === 'Observer' ? lab.obsHorizon : lab.fullHorizon;
        const expectedTotal = String(horizon).padStart(2, '0');
        await expect(page.locator('.ws-breadcrumb')).toContainText(`${lvl}`);
        await expect(page.locator('.ws-breadcrumb')).toContainText(`01 of ${expectedTotal}`);

        const railText = await page.getByRole('complementary').innerText();
        expect(railText).toContain(`${lvl} parameters:`);
        const paramLine = railText.split('\n').find((l) => l.includes(`${lvl} parameters:`)) ?? '';
        const set = paramLabelsByLab.get(lab.key) ?? new Set<string>();
        set.add(paramLine.replace(`${lvl} parameters:`, '').trim());
        paramLabelsByLab.set(lab.key, set);

        for (let s = 1; s <= horizon; s++) {
          await expect(page).toHaveURL(new RegExp(`/step/${s}$`));
          await page.locator('input[type="radio"][name^="step-choice"]').first().check();
          await page.locator('#prediction-input').fill('10');
          await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
          await page.getByRole('button', { name: 'Medium' }).click();
          await page.getByRole('button', { name: /^Commit /i }).click();
          await expect(page.getByText(/Receipt ·/i)).toBeVisible();
          if (s < horizon) {
            await page.getByRole('button', { name: /Continue to/i }).click();
          }
        }

        await page.getByRole('button', { name: /Proceed to transfer check/i }).click();
        await expect(page).toHaveURL(/\/transfer/);
        await submitTransfer(page, 8);
        await expect(page).toHaveURL(/\/report/);
        await expect(page.locator('main')).toContainText(lvl);
      }
    }

    // Verify all 4 levels produced distinct parameter labels for every lab
    for (const lab of LABS) {
      expect(paramLabelsByLab.get(lab.key)?.size).toBe(4);
    }
  });
});
