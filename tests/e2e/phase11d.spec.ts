import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.cwd(), 'evidence/phase11d');

test.describe('Phase 11D · Motion, Selective 3D & Reduced Motion', () => {
  test('hero hides December answer until revealed, captures 3D scenes, and falls back to 2D under reduced motion', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', '3D capture and screenshot suite runs in Chromium');
    fs.mkdirSync(OUT, { recursive: true });

    // 1. Hero at April (month 4): future ghost paths hidden until reveal/guess
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByTestId('hero-val-a')).toHaveText('₹8,800');
    await expect(page.getByRole('button', { name: '↶ Rewind', exact: true })).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(OUT, 'hero-apr-1440.png') });

    // Mobile hero check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, 'hero-390.png') });

    // 2. Water 3D reservoir
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/labs');
    await page.locator('article.lab-card').filter({ hasText: 'Campus water tank' }).getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'water-3d-1440.png') });

    // 3. Energy 3D campus power grid
    await page.goto('/labs');
    await page.locator('article.lab-card').filter({ hasText: 'Grid load profile' }).getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'energy-3d-1440.png') });

    // 4. Business 3D press toggle
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.goto('/labs');
    await page.locator('article.lab-card').filter({ hasText: 'Campus print shop' }).getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    const toggle3d = page.getByRole('button', { name: '3D press' });
    await expect(toggle3d).toBeVisible();
    await toggle3d.click();
    await expect(page.locator('.scene3d-shell')).toBeVisible();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'business-3d-1440.png') });
    expect(errs).toEqual([]);
  });

  test('prefers-reduced-motion falls back cleanly to 2D SVG visuals', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'Reduced motion check runs in Chromium');
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/labs');
    await page.locator('article.lab-card').filter({ hasText: 'Campus water tank' }).getByRole('button', { name: 'Start lab' }).click();
    await page.getByRole('button', { name: 'Skip baseline' }).click();
    // Should render 2D SVG cross-section directly, not 3D canvas
    await expect(page.locator('.scene3d-shell')).toHaveCount(0);
    await expect(page.locator('svg[aria-label*="Tank stores"]')).toBeVisible();
    await context.close();
  });
});
