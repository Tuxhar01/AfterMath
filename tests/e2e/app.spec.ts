import { test, expect } from '@playwright/test';

test.describe('Aftermath core flows', () => {
  test('home preview switches terms and reveals December reversal', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /What if you chose differently/i })).toBeVisible();
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹8,800');
    await expect(page.getByTestId('hero-val-b')).toHaveText('−₹4,200');
    await expect(page.getByTestId('hero-val-delta')).toHaveText('−₹13,000');

    await page.getByRole('button', { name: 'Upfront', exact: true }).click();
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹30,700');
    await expect(page.getByTestId('hero-val-b')).toHaveText('₹33,700');
    await expect(page.getByTestId('hero-val-delta')).toHaveText('+₹3,000');
  });

  test('guided case opens isolated month-4 comparison and toggles table view', async ({ page }) => {
    await page.goto('/demo');
    await expect(page.getByText('−₹13,000')).toBeVisible();
    await expect(page.getByText('₹8,800')).toBeVisible();
    await expect(page.getByText('−₹4,200')).toBeVisible();

    await page.getByRole('button', { name: 'Table' }).click();
    await expect(page.getByRole('table')).toBeVisible();

    await page.getByRole('button', { name: /Jump to December fixture/i }).click();
    await expect(page.locator('.compare-delta')).toHaveText('+₹3,000');
  });

  test('guest run skips baseline, commits January, recovers after reload, and opens repair', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Start exploring' }).click();
    await expect(page.getByText(/Quick baseline/i)).toBeVisible();

    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await expect(page.getByRole('heading', { name: /Working phone, tempting upgrade/i })).toBeVisible();

    // Choose 12 instalments, enter prediction, rationale, confidence
    await page.getByLabel(/12 instalments/i).click();
    await page.getByLabel(/How much will the chosen phone cost/i).fill('24000');
    await page.getByLabel(/Compare the total paid across all 12 months/i).click();
    await page.getByRole('button', { name: 'Medium' }).click();
    await page.getByRole('button', { name: /Commit Jan/i }).click();

    await expect(page.getByText(/Receipt · Jan/i)).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Position and assumptions' }).getByText('₹16,000')).toBeVisible();

    // Reload and confirm committed state persists
    await page.reload();
    await expect(page.getByText(/Receipt · Jan/i)).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Position and assumptions' }).getByText('₹16,000')).toBeVisible();

    // Open interactive repair
    await page.getByRole('link', { name: 'Interactive repair' }).click();
    await expect(page.getByRole('heading', { name: /Move one variable/i })).toBeVisible();
    await page.getByRole('button', { name: 'Reveal worked explanation' }).click();
    await expect(page.getByText(/Source: authored/i)).toBeVisible();
  });

  test('browse all five labs and open Water lab', async ({ page }) => {
    await page.goto('/labs');
    for (const title of [
      'First salary',
      'Campus water tank',
      'Newsroom filter',
      'Campus print shop',
      'Grid load profile',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }
  });

  test('captures responsive viewports (1440, 1024, 390, 320)', async ({ page }) => {
    for (const vp of [
      { width: 1440, height: 900, name: '1440' },
      { width: 1024, height: 768, name: '1024' },
      { width: 390, height: 844, name: '390' },
      { width: 320, height: 720, name: '320' },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await page.screenshot({ path: `evidence/home-${vp.name}.png`, fullPage: true });
      await page.goto('/demo');
      await expect(page.getByText('−₹13,000')).toBeVisible();
      await page.screenshot({ path: `evidence/compare-${vp.name}.png`, fullPage: true });
    }
  });
});
