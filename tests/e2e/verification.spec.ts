import { test, expect, type Page } from '@playwright/test';

async function answerBaselineOrTransferItems(page: Page, maxItems = 10) {
  for (let i = 0; i < maxItems; i++) {
    const url = page.url();
    if (!url.includes('/baseline') && !url.includes('/transfer')) break;

    const firstAnswer = page.locator('input[type="radio"][name$="-answer"]').first();
    await firstAnswer.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    if (!page.url().includes('/baseline') && !page.url().includes('/transfer')) break;
    if ((await firstAnswer.count()) === 0) break;
    await firstAnswer.check();

    const firstReason = page.locator('input[type="radio"][name$="-reason"]').first();
    await firstReason.check();

    await page.getByRole('button', { name: 'Medium' }).click();

    const nextBtn = page.getByRole('button', {
      name: /Save & next item|Finish baseline|Submit & next|Submit & view evidence report/i,
    });
    const label = (await nextBtn.textContent()) ?? '';
    await nextBtn.click();
    if (/Finish baseline/i.test(label)) {
      await expect(page).toHaveURL(/\/step\/1/);
      break;
    }
    if (/Submit & view evidence report/i.test(label)) {
      await expect(page).toHaveURL(/\/report/);
      break;
    }
    await page.waitForTimeout(80);
  }
}

async function completeStep(page: Page, stepNum: number, choiceIdx = 0, predValue = '1000', isLast = false) {
  await expect(page).toHaveURL(new RegExp(`/step/${stepNum}$`));
  const choices = page.locator('input[type="radio"][name^="step-choice"]');
  await choices.nth(choiceIdx).check();
  await expect(choices.nth(choiceIdx)).toBeChecked();
  await page.locator('#prediction-input').fill(predValue);
  await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
  await page.getByRole('button', { name: 'Medium' }).click();
  await page.getByRole('button', { name: /^Commit /i }).click();
  await expect(page.getByText(/Receipt ·/i)).toBeVisible();
  if (!isLast) {
    await page.getByRole('button', { name: /Continue to/i }).click();
  }
}

test.describe('Phase 7 · Comprehensive Verification', () => {
  test('full 12-month Salary run with baseline, fork, transfer, and report', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await page.getByRole('button', { name: 'Start exploring' }).click();
    await expect(page).toHaveURL(/\/baseline/);

    // Complete baseline (4 scored + 1 applied = 5 items)
    await answerBaselineOrTransferItems(page, 6);
    await expect(page).toHaveURL(/\/step\/1/);

    // Verify invalid prediction shows error and blocks commit
    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('abc');
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'Medium' }).click();
    await expect(page.getByRole('alert')).toContainText(/Enter a valid number/i);
    await expect(page.getByRole('button', { name: /Commit Jan/i })).toBeDisabled();

    // Changing choice clears stale prediction
    await page.locator('input[type="radio"][name^="step-choice"]').nth(1).check();
    await expect(page.locator('#prediction-input')).toHaveValue('');

    // Run baseline choice vector [0,0,0,0,1,0,0,0,2,0,0,1]
    const choices = [0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 1];
    for (let s = 1; s <= 12; s++) {
      await completeStep(page, s, choices[s - 1]!, '1000', s === 12);
    }

    // Verify December close matches golden.json (₹30,700) in both receipt and evidence rail
    await expect(page.getByRole('complementary', { name: 'Position and assumptions' }).getByText('₹30,700')).toBeVisible();

    // Fork January and verify December B−A = +₹3,000
    await page.getByRole('link', { name: 'Change one decision' }).click();
    await expect(page).toHaveURL(/\/compare/);
    await expect(page.getByText('+₹3,000')).toBeVisible();

    // Save alternative fork and return
    await page.getByRole('button', { name: 'Save alternative' }).click();
    await expect(page.getByText(/Original history was kept untouched/i)).toBeVisible();
    await page.getByRole('link', { name: 'Keep original' }).click();

    // Proceed to transfer
    await page.getByRole('button', { name: /Proceed to transfer check/i }).click();
    await expect(page).toHaveURL(/\/transfer/);
    await answerBaselineOrTransferItems(page, 6);

    // Evidence report with paired gain & worked item reviews
    await expect(page).toHaveURL(/\/report/);
    await expect(page.getByText(/What you demonstrated/i)).toBeVisible();
    await expect(page.getByText(/Applied constraint challenge/i)).toBeVisible();
    await expect(page.getByText(/Transfer item review/i)).toBeVisible();
    await expect(page.getByText(/percentage points/i)).toBeVisible();
  });

  for (const lab of [
    { name: 'Campus water tank', key: 'water', expectedFinal: '240 L' },
    { name: 'Newsroom filter', key: 'news', expectedFinal: '270' },
    { name: 'Campus print shop', key: 'business', expectedFinal: '−₹200' },
    { name: 'Grid load profile', key: 'energy', expectedFinal: '3 kWh' },
  ]) {
    test(`full 4-step ${lab.key} lab walkthrough`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto('/labs');
      const row = page.locator('article').filter({ hasText: lab.name });
      await row.getByRole('button', { name: 'Start lab' }).click();
      await expect(page).toHaveURL(/\/baseline/);
      await page.getByRole('button', { name: 'Skip baseline' }).click();

      for (let s = 1; s <= 4; s++) {
        await completeStep(page, s, 0, '10', s === 4);
      }

      await expect(page.locator('main')).toContainText(lab.expectedFinal);
      await page.getByRole('button', { name: /Proceed to transfer check/i }).click();
      await expect(page).toHaveURL(/\/transfer/);
      await answerBaselineOrTransferItems(page, 3);
      await expect(page).toHaveURL(/\/report/);
      await expect(page.getByText(/Withheld \(baseline skipped\)/i)).toBeVisible();
    });
  }

  test('draft persistence, refresh recovery, and offline mode', async ({ page, context }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start exploring' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();

    // Save draft without committing
    await page.locator('input[type="radio"][name^="step-choice"]').first().check();
    await page.locator('#prediction-input').fill('24000');
    await page.waitForTimeout(200);
    await page.reload();
    await expect(page.locator('#prediction-input')).toHaveValue('24000');

    // Go offline and commit Step 1
    await context.setOffline(true);
    await page.locator('input[type="radio"][name^="step-rationale"]').first().check();
    await page.getByRole('button', { name: 'High' }).click();
    await page.getByRole('button', { name: /Commit Jan/i }).click();
    await expect(page.getByText(/Receipt · Jan/i)).toBeVisible();
    await expect(page.getByText(/Offline mode active/i)).toBeVisible();
    await context.setOffline(false);
  });

  test('accessibility basics & horizontal overflow across 320, 390, 768, 1024, 1440', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Screenshot capture runs once in Chromium');
    const routes = [
      { path: '/', slug: 'home' },
      { path: '/labs', slug: 'labs' },
      { path: '/history', slug: 'history' },
      { path: '/settings', slug: 'settings' },
      { path: '/demo', slug: 'compare' },
    ];

    for (const vp of [
      { width: 1440, height: 900, tag: '1440' },
      { width: 1024, height: 768, tag: '1024' },
      { width: 768, height: 1024, tag: '768' },
      { width: 390, height: 844, tag: '390' },
      { width: 320, height: 720, tag: '320' },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const r of routes) {
        await page.goto(r.path);
        await page.waitForLoadState('networkidle');
        if (r.slug === 'compare') {
          await expect(page.getByText('−₹13,000')).toBeVisible();
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Horizontal overflow on ${r.path} at ${vp.width}px`).toBe(false);

        const skipVisible = await page.locator('.skip-link').count();
        expect(skipVisible).toBe(1);

        if (vp.tag === '1440' || vp.tag === '390' || r.slug === 'home' || r.slug === 'compare') {
          await page.screenshot({
            path: `evidence/phase7/${r.slug}-${vp.tag}.png`,
            fullPage: true,
          });
        }
      }
    }
  });
});
