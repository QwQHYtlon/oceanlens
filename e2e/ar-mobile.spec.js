import { test, expect } from '@playwright/test';

test.describe('AR gate on a mobile viewport', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });

  test('species detail opens the camera permission gate and keeps page width contained', async ({ page }) => {
    await page.goto('/species/manatee');
    await expect(page.locator('.creature-viewer__accuracy-badge')).toHaveText('代表模型');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.locator('.species-detail__ar-button').click();
    await expect(page.locator('.ar-scene')).toHaveAttribute('data-ar-phase', 'permission');
    await expect(page.locator('.ar-permission')).toContainText('允許相機');
    await expect(page.getByRole('button', { name: /允許相機/ })).toBeVisible();
    await expect(page.locator('.ar-scene')).toHaveAttribute('data-ar-phase', 'permission');
  });

  test('species detail defers 3D on mobile and loads it on demand', async ({ page }) => {
    await page.goto('/species/manatee');
    await expect(page.locator('[data-viewer-teaser="true"]')).toBeVisible();
    await expect(page.locator('.creature-viewer__accuracy-badge')).toHaveText('代表模型');
    await expect(page.locator('.creature-viewer__canvas canvas')).toHaveCount(0);

    await page.locator('.creature-viewer__teaser-cta').click();
    await expect(page.locator('.creature-viewer__canvas canvas')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('[data-viewer-teaser="true"]')).toHaveCount(0);
    await expect(page.locator('.creature-viewer__compare-toggle')).toBeEnabled();
  });

  test('explore page defers the 3D ocean scene on mobile and loads it on demand', async ({ page }) => {
    await page.goto('/explore');
    await expect(page.locator('.explore__preview')).toBeVisible();
    await expect(page.locator('.explore__preview-creature')).toHaveAttribute('src', /species-thumbs/);
    await expect(page.locator('.explore__preview-cta')).toHaveText(/載入 3D 海洋場景/);
    await expect(page.locator('.explore__stage canvas')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.locator('.explore__preview-cta').click();
    await expect(page.locator('.explore__stage canvas')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('.explore__preview')).toHaveCount(0);
  });

  test('AR hub shows a lightweight preview first and loads the 3D stage on demand', async ({ page }) => {
    await page.goto('/ar');
    await expect(page.locator('.ar-hub h1')).toContainText('把海洋');
    await expect(page.locator('.ar-hub__accuracy')).toBeVisible();
    await expect(page.locator('.ar-hub__accuracy-label')).toHaveText(/代表模型|專屬模型|掃描標本/);
    await expect(page.locator('[data-ar-preview-mode="poster"]')).toBeVisible();
    await expect(page.locator('.ar-hub__poster-image')).toBeVisible();
    await expect(page.locator('.ar-hub__stage-viewer canvas')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.getByRole('button', { name: '載入互動 3D 預覽' }).click();
    await expect(page.locator('.ar-hub__stage-viewer canvas')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('[data-ar-preview-mode="3d"]')).toBeVisible();
    await expect(page.locator('.ar-hub__accuracy')).toBeVisible();
  });
});

test('desktop AR entry explains the mobile QR fallback', async ({ page }) => {
  await page.goto('/species/manatee');
  await page.locator('.species-detail__ar-button').click();
  await expect(page.locator('.ar-scene--fallback')).toBeVisible();
  await expect(page.locator('.ar-fallback__title')).toHaveText('AR 體驗請使用手機開啟');
  await expect(page.locator('.ar-scene--fallback svg').first()).toBeVisible();
});
