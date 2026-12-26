import { test, expect } from '@playwright/test';

test.describe('mobile home hero', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  });

  test('shows a lightweight poster first and loads the 3D whale only on demand', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const poster = page.locator('.home-hero__stage-poster');
    await expect(poster).toBeVisible();
    await expect(page.locator('.home-hero__stage-poster-image')).toHaveAttribute(
      'src',
      /humpback-whale-mobile/,
    );
    await expect(page.locator('.home-hero__stage-load')).toHaveText(/載入互動 3D 模型/);
    await expect(page.locator('.home-hero__stage-label')).toContainText('Preview');
    await expect(page.locator('.home-hero__stage-viewer canvas')).toHaveCount(0);

    await page.locator('.home-hero__stage-load').click();
    await expect(page.locator('.home-hero__stage-viewer canvas')).toBeVisible({ timeout: 25_000 });
    await expect(poster).toHaveCount(0);
    await expect(page.locator('.home-hero__stage-label')).toContainText('3D');
  });
});

test.describe('desktop home hero', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('autoloads the interactive 3D whale', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('.home-hero__stage-poster')).toHaveCount(0);
    await expect(page.locator('.home-hero__stage-viewer canvas')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('.home-hero__stage-label')).toContainText('3D');
  });
});
