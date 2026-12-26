import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { w: 320, h: 720, save: true },
  { w: 360, h: 800, save: false },
  { w: 375, h: 812, save: false },
  { w: 390, h: 844, save: true },
  { w: 412, h: 915, save: false },
  { w: 430, h: 932, save: true },
  { w: 768, h: 1024, save: true },
  { w: 820, h: 1180, save: true },
  { w: 834, h: 1194, save: false },
  { w: 1024, h: 768, save: true },
  { w: 1180, h: 820, save: false },
  { w: 1280, h: 720, save: false },
  { w: 1366, h: 768, save: true },
  { w: 1440, h: 900, save: true },
  { w: 1536, h: 864, save: false },
  { w: 1920, h: 1080, save: true },
  { w: 2560, h: 1440, save: false },
];

test.describe('Phase 9A · Premium Landing Page', () => {
  test('interactive hero scrubber, prediction, story stages, scenario explorer & reasoning demo', async ({ page }) => {
    await page.goto('/');

    // Exact deterministic April numbers
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹8,800');
    await expect(page.getByTestId('hero-val-b')).toHaveText('−₹4,200');
    await expect(page.getByTestId('hero-val-delta')).toHaveText('−₹13,000');

    // Expand timeline controls and scrub to December
    await page.getByRole('button', { name: /Timeline & controls/i }).click();
    const scrubber = page.getByLabel('Timeline month scrubber');
    await scrubber.fill('12');
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹30,700');
    await expect(page.getByTestId('hero-val-b')).toHaveText('₹33,700');
    await expect(page.getByTestId('hero-val-delta')).toHaveText('+₹3,000');

    // Scroll story stage switching
    await page.getByRole('button', { name: /03\s+Rewind/i }).click();
    await expect(page.getByText('Same year. One changed choice.')).toBeVisible();

    // Scenario explorer switching through all 5 scenarios
    for (const name of ['Campus water', 'Newsroom', 'Print shop', 'Power grid', 'First salary']) {
      await page.getByRole('tab', { name: new RegExp(name, 'i') }).click();
      await expect(page.getByRole('button', { name: new RegExp(`Launch ${name}`, 'i') })).toBeVisible();
    }

    // Reasoning demo switching
    await page.getByRole('tab', { name: '2. Follow-up probe' }).click();
    await expect(page.getByText(/If 12 L arrived after the bill is due/i)).toBeVisible();
    await page.getByRole('tab', { name: '3. Transfer test' }).click();
    await expect(page.getByText(/theatre-costume constraint problem/i)).toBeVisible();
  });

  test('mobile drawer opens and navigates cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeVisible();
    await page.locator('.lp-mobile-drawer').getByRole('link', { name: 'Your history' }).click();
    await expect(page).toHaveURL(/\/history/);
  });

  test('axe-core scan finds zero serious/critical violations on redesigned landing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe-core runs in Chromium');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).analyze();
    const severe = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical'
    );
    expect(severe, severe.map((v) => `${v.id}: ${v.help}`).join('; ')).toEqual([]);
  });

  test('zero horizontal overflow across all 17 viewports + screenshots', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Viewport sweep runs in Chromium');
    test.setTimeout(120_000);
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `Overflow on / at ${vp.w}x${vp.h}`).toBe(false);

      if (vp.save) {
        await page.screenshot({
          path: `evidence/phase9a/landing-${vp.w}.png`,
          fullPage: vp.w === 1440 || vp.w === 390,
        });
      }
    }
  });
});
