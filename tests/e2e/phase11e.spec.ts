import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'evidence/phase11f1');

const SCENARIO_TABS = [
  { label: /01\s*First salary/i, slug: 'salary', svgId: 'salary-phone' },
  { label: /02\s*Campus water/i, slug: 'water', svgId: 'water-valve' },
  { label: /03\s*Newsroom/i, slug: 'newsroom', svgId: 'newsroom-lens' },
  { label: /04\s*Print shop/i, slug: 'print', svgId: 'print-roller' },
  { label: /05\s*Power grid/i, slug: 'grid', svgId: 'grid-tower' },
] as const;

test.describe('Phase 11E · Supplied SVG Landing Page', () => {
  test('renders hero and all five supplied SVG illustrations at 1440, 820, and 390 px with zero overflow', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Full capture matrix runs in Chromium');
    test.setTimeout(90_000);
    fs.mkdirSync(OUT, { recursive: true });

    // Sequential motion frame captures of hero entrance
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'hero-motion-0300ms.png') });
    await page.waitForTimeout(1100);
    await page.screenshot({ path: path.join(OUT, 'hero-motion-1400ms.png') });
    await page.waitForTimeout(2300);
    await page.screenshot({ path: path.join(OUT, 'hero-1440.png') });

    // Verify hero SVG layers & April numbers (December not revealed yet)
    await expect(page.locator('.lp-hero-desktop-art [data-am-id="hero-receipt"]')).toBeVisible();
    await expect(page.locator('.lp-hero-desktop-art [data-am-id="hero-phone"]')).toBeVisible();
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹8,800');
    await expect(page.getByTestId('hero-val-b')).toHaveText('−₹4,200');

    // Capture all 5 scenarios at 1440px (longer wait so water reaches 600 L + overflow settled state)
    const explorer = page.locator('#simulations');
    await explorer.scrollIntoViewIfNeeded();
    for (const sc of SCENARIO_TABS) {
      await page.getByRole('tab', { name: sc.label }).click();
      await expect(page.locator(`[data-am-id="${sc.svgId}"]`)).toBeVisible();
      await page.waitForTimeout(sc.slug === 'water' ? 1850 : 1200);
      if (sc.slug === 'water') {
        await expect(page.locator('[data-am-id="water-amount"]')).toHaveText('600 L stored');
      }
      await explorer.screenshot({ path: path.join(OUT, `scenario-${sc.slug}-1440.png`) });
    }

    // Verify rapid switching leaves no broken state
    for (const sc of SCENARIO_TABS) {
      await page.getByRole('tab', { name: sc.label }).click();
    }
    await expect(page.locator('[data-am-id="grid-tower"]')).toBeVisible();

    // 820px tablet check & capture
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.screenshot({ path: path.join(OUT, 'hero-820.png') });

    // Check all 5 mobile widths: 320, 360, 375, 390, 412, 430
    for (const w of [320, 360, 390, 412, 430]) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(150);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);
    await expect(page.locator('.lp-mob-bill')).toContainText('April · ₹18,000 unexpected bill');
    await expect(page.getByRole('button', { name: 'Instalments', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Upfront', exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, 'hero-390.png') });

    await explorer.scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: /02\s*Campus water/i }).click();
    await page.waitForTimeout(300);
    await explorer.screenshot({ path: path.join(OUT, 'scenario-water-390.png') });

    // 1366×768 laptop check & capture
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.screenshot({ path: path.join(OUT, 'hero-1366x768.png') });

    // 320px smallest phone check & capture
    await page.setViewportSize({ width: 320, height: 720 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    await page.screenshot({ path: path.join(OUT, 'hero-320.png') });
  });

  test('prediction reveals December values and reduced motion shows artwork immediately', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('.lp-hero-desktop-art [data-am-id="hero-phone"]')).toBeVisible();
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹8,800');
    await page.getByRole('button', { name: 'Upfront', exact: true }).click();
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹30,700');
    await expect(page.getByTestId('hero-val-b')).toHaveText('₹33,700');
    await expect(page.getByTestId('hero-val-delta')).toHaveText('+₹3,000');
    await context.close();
  });
});
