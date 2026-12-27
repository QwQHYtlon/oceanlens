import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const setRange = async (page, index, value) => {
  await page
    .locator('.simulation input[type="range"]')
    .nth(index)
    .evaluate((input, nextValue) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, String(nextValue));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
};

test('homepage, species search and favorite persistence', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/OceanLens/);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.getByRole('link', { name: '海洋生物' }).first()).toBeVisible();

  await page.goto('/species');
  const search = page.getByPlaceholder('搜尋海洋生物的中文或英文名稱…');
  await search.fill('小丑魚');
  await expect(page.locator('.species-card').first()).toContainText('小丑魚');

  await page.getByRole('button', { name: '收藏 小丑魚' }).click();
  await expect(page.getByRole('button', { name: '取消收藏 小丑魚' })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('oceanlens.favorites.v1') || '[]'))).toContain('clownfish');

  await page.reload();
  await page.locator('.species__favorites-toggle').click();
  await expect(page.locator('.species-card')).toHaveCount(1);
  await expect(page.locator('.species-card__name')).toHaveText('小丑魚');
});

test('species detail exposes model accuracy and true-size comparison', async ({ page }) => {
  await page.goto('/species/manatee');
  await expect(page.locator('.species-detail__name')).toHaveText('海牛');
  await expect(page.locator('.creature-viewer__accuracy-badge')).toHaveText('代表模型');
  await expect(page.locator('.creature-viewer__accuracy-note')).toContainText('以 Dugong 模型示意');

  const compare = page.locator('.creature-viewer__compare-toggle');
  await expect(compare).toBeEnabled();
  await expect(page.locator('.creature-viewer')).toHaveAttribute('data-size-mode', 'display');

  await compare.click();
  await expect(page.locator('.creature-viewer')).toHaveAttribute('data-size-mode', 'real');
  await expect(page.locator('.creature-viewer__compare-hud')).toContainText('實際體長 2.5-4m');
  await expect(page.locator('.creature-viewer__compare-hud')).toContainText('以 4 m 對照');
  await expect(page.locator('.creature-viewer__compare-hud')).toContainText('成人 1.7 m');
  await expect(page.locator('.creature-viewer__accuracy-note')).toContainText('以體長上限 4 m 等比例顯示');

  await compare.click();
  await expect(page.locator('.creature-viewer')).toHaveAttribute('data-size-mode', 'display');
  await expect(page.locator('.creature-viewer__compare-hud')).toHaveCount(0);

  await page.goto('/species/coral');
  const coralCompare = page.locator('.creature-viewer__compare-toggle');
  await expect(coralCompare).toBeDisabled();
  await expect(coralCompare).toHaveAttribute('title', /群落尺度/);
});

test('3D model gallery filters by model accuracy', async ({ page }) => {
  await page.goto('/3d-models');
  await expect(page.locator('.models-page__note')).toContainText('203 種使用代表模型');
  await expect(page.locator('.models-page__count')).toContainText('顯示 356 個模型');

  await page.locator('[data-accuracy-filter="scan"]').click();
  await expect(page.locator('.models-page__count')).toContainText('顯示 4 個模型');
  await expect(page.locator('.species-card')).toHaveCount(4);
  await expect(page.locator('[data-accuracy-filter="scan"]')).toHaveAttribute('aria-pressed', 'true');

  await page.locator('[data-accuracy-filter="dedicated"]').click();
  await expect(page.locator('.models-page__count')).toContainText('顯示 149 個模型');

  await page.locator('[data-accuracy-filter="representative"]').click();
  await expect(page.locator('.models-page__count')).toContainText('顯示 203 個模型');
  await expect(page.locator('.species-card')).toHaveCount(24);
});

test('simulation scenarios save, share, replay and export JSON', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    } catch {
      // navigator.share may not be configurable in every browser.
    }
    try {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.__copiedSimulationUrl = text;
          },
        },
        configurable: true,
      });
    } catch {
      // The app also has an execCommand fallback.
    }
  });

  const shareParams = new URLSearchParams({
    temperature: '31',
    pollution: '55',
    plastic: '40',
    name: '珊瑚警戒',
  });
  await page.goto(`/simulation?${shareParams.toString()}`);
  await expect(page.locator('.simulation__scenario-name input')).toHaveValue('珊瑚警戒');
  await expect(page.locator('.simulation__scenario-notice')).toHaveText('已套用分享連結的模擬情境。');
  await expect(page.locator('[data-metric="ecosystemHealth"]')).toHaveAttribute('data-sim-value', '46');
  await expect(page.locator('.simulation input[type="range"]').nth(0)).toHaveValue('31');

  await page.getByRole('button', { name: '儲存情境', exact: true }).click();
  await expect(page.locator('.simulation__scenario-card')).toHaveCount(1);
  await expect(page.locator('.simulation__scenario-card')).toContainText('珊瑚警戒');
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('oceanlens.simulation.scenarios.v1') || '[]').length,
    ),
  ).toBe(1);

  await page.reload();
  await expect(page.locator('.simulation__scenario-card')).toHaveCount(1);
  await expect(page.locator('[data-metric="ecosystemHealth"]')).toHaveAttribute('data-sim-value', '46');

  await setRange(page, 0, 29);
  await setRange(page, 1, 15);
  await setRange(page, 2, 20);
  await expect(page).toHaveURL(/temperature=29/);
  await expect(page).toHaveURL(/pollution=15/);
  await expect(page).toHaveURL(/plastic=20/);

  await page.getByRole('button', { name: '分享連結', exact: true }).click();
  await expect(page.locator('.simulation__scenario-notice')).toContainText('已複製分享連結');
  const copiedUrl = await page.evaluate(() => window.__copiedSimulationUrl || '');
  expect(copiedUrl).toContain('/simulation?');
  expect(copiedUrl).toContain('temperature=29');
  expect(copiedUrl).toContain('name=');

  await page.locator('.simulation__scenario-card-actions button').filter({ hasText: '載入重播' }).click();
  await expect(page.locator('.simulation input[type="range"]').nth(0)).toHaveValue('31');
  await expect(page.locator('.simulation input[type="range"]').nth(1)).toHaveValue('55');
  await expect(page.locator('.simulation input[type="range"]').nth(2)).toHaveValue('40');
  await expect(page).toHaveURL(/temperature=31/);
  await expect(page.locator('.simulation__scenario-notice')).toContainText('正在重播');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '匯出 JSON', exact: true }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('oceanlens-simulation-31C-pollution55-plastic40.json');
  const report = JSON.parse(await fs.readFile(await download.path(), 'utf8'));
  expect(report.schemaVersion).toBe(1);
  expect(report.scenario).toEqual({ name: '珊瑚警戒', temperature: 31, pollution: 55, plastic: 40 });
  expect(report.metrics.ecosystemHealth).toBe(46);
  expect(report.curves).toHaveLength(4);
  expect(report.simulated).toBe(true);
  expect(report.disclaimer).toContain('不是真實海域監測數據');

  await page.getByRole('button', { name: '刪除情境 珊瑚警戒' }).click();
  await expect(page.locator('.simulation__scenario-card')).toHaveCount(0);
  await expect(page.locator('.simulation__scenario-notice')).toContainText('已刪除情境');
});

test('real-data simulation shows NOAA CRW, OBIS and RLS snapshots, provenance and region switch', async ({ page }) => {
  await page.goto('/simulation');
  const section = page.locator('[data-realdata-section="noaa-crw"]');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toBeVisible();
  await expect(section).toContainText('NOAA Coral Reef Watch');
  await expect(section).toContainText('2026-12-25');
  await expect(section.locator('.realdata__panel[data-realdata-active]')).toHaveAttribute('data-realdata-active', 'gbr-cairns');
  await expect(section.locator('[data-realdata-metric="meanDhw"]')).toContainText('0.17');
  await expect(section.locator('[data-realdata-metric="baaMax"]')).toContainText('白化警告');
  await expect(section.locator('[data-realdata-metric="baaMax"]')).toContainText('Bleaching Warning');
  await expect(
    section.getByRole('link', { name: /NOAA CRW 5 km 產品說明/ }),
  ).toHaveAttribute('href', /coralreefwatch\.noaa\.gov/);

  const obis = section.locator('[data-obis-section]');
  await expect(obis).toHaveAttribute('data-obis-region', 'gbr-cairns');
  await expect(obis.locator('[data-obis-metric="records"]')).toContainText('1,016,291');
  await expect(obis.locator('[data-obis-metric="species"]')).toContainText('7,079');
  await expect(obis).toContainText('Larus novaehollandiae');
  await expect(obis).toContainText('Australian Microbiome 16S');
  await expect(obis.getByRole('link', { name: /OBIS 入口網站/ })).toHaveAttribute(
    'href',
    'https://obis.org/',
  );

  const rls = section.locator('[data-rls-section]');
  await expect(rls).toHaveAttribute('data-rls-region', 'gbr-cairns');
  await expect(rls.locator('[data-rls-metric="effort"]')).toContainText('184 場');
  await expect(rls.locator('[data-rls-metric="effort"]')).toContainText('368 blocks');
  await expect(rls.locator('[data-rls-metric="abundance"]')).toContainText('631.5');
  await expect(rls.locator('[data-rls-metric="richness"]')).toContainText('45');
  await expect(rls.locator('[data-rls-metric="biomass"]')).toContainText('17.9');
  await expect(rls).toContainText('Neopomacentrus azysron');
  await expect(rls).toContainText('Pomacentridae');
  await expect(rls.locator('[data-rls-scenario]')).toContainText('白化警告');
  await expect(rls.locator('[data-rls-scenario]')).toContainText('不是預測');
  await expect(rls).toContainText('未校準');

  await section.locator('[data-realdata-region="belize-barrier-reef"]').click();
  await expect(section.locator('.realdata__panel[data-realdata-active]')).toHaveAttribute(
    'data-realdata-active',
    'belize-barrier-reef',
  );
  await expect(section.locator('[data-realdata-metric="meanDhw"]')).toContainText('1.68');
  await expect(section.locator('[data-realdata-metric="baaMax"]')).toContainText('無壓力');
  await expect(section.locator('.realdata__history-notes')).toContainText('8.09');
  await expect(section.locator('.realdata__provenance--crw')).toContainText('未依珊瑚礁面積加權');
  await expect(section.locator('.realdata__limits')).toContainText('不是整全生態模型');
  await expect(obis).toHaveAttribute('data-obis-region', 'belize-barrier-reef');
  await expect(obis.locator('[data-obis-metric="records"]')).toContainText('66,788');
  await expect(obis.locator('[data-obis-metric="species"]')).toContainText('2,533');
  await expect(obis).toContainText('Acanthurus coeruleus');
  await expect(obis).toContainText('UNESCO eDNA expedition');
  await expect(obis).toContainText('presence-only');
  await expect(rls).toHaveAttribute('data-rls-region', 'belize-barrier-reef');
  await expect(rls.locator('[data-rls-metric="effort"]')).toContainText('123 場');
  await expect(rls.locator('[data-rls-metric="effort"]')).toContainText('246 blocks');
  await expect(rls.locator('[data-rls-metric="abundance"]')).toContainText('379.5');
  await expect(rls.locator('[data-rls-metric="richness"]')).toContainText('25');
  await expect(rls).toContainText('Stegastes partitus');
  await expect(rls.locator('[data-rls-scenario]')).toContainText('無壓力');
  await expect(rls).toContainText('壓力—反應校準');

  await section.locator('.realdata__table:not(.rls__table) summary').click();
  await expect(section.locator('.realdata__table:not(.rls__table) table')).toBeVisible();
  await expect(section.locator('.realdata__table:not(.rls__table) tbody tr')).toHaveCount(13);
  await section.locator('.rls__table summary').click();
  await expect(section.locator('.rls__table table')).toBeVisible();
  await expect(section.locator('.rls__table tbody tr')).toHaveCount(7);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/simulation');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('.realdata__metrics').first()).toBeVisible();
  await expect(section.locator('[data-obis-section] .obis__grid')).toBeVisible();
  await expect(section.locator('[data-rls-section] .rls__grid')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});

test('exploratory calibration shows weak associations, confidence intervals and negative validation', async ({ page }) => {
  await page.goto('/simulation');
  const section = page.locator('[data-calibration-section]');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toBeVisible();
  await expect(section.locator('[data-calibration-verdict]')).toContainText('不支持可用的預測校準');
  await expect(section.locator('[data-calibration-verdict]')).toContainText('與 0 相容');

  const abundance = section.locator('[data-calibration-result="abundance"]');
  const richness = section.locator('[data-calibration-result="richness"]');
  const biomass = section.locator('[data-calibration-result="biomass"]');
  await expect(abundance).toContainText('−1.0%');
  await expect(abundance).toContainText('−2.7% 至 +0.7%');
  await expect(abundance).toContainText('−0.003');
  await expect(abundance).toContainText('CI 跨 0');
  await expect(richness).toContainText('−0.3%');
  await expect(richness).toContainText('−0.006');
  await expect(biomass).toContainText('+0.8%');
  await expect(biomass).toContainText('−0.011');

  await expect(section.locator('[data-calibration-chart]')).toHaveCount(3);
  await expect(section.locator('[data-calibration-chart="abundance"]')).toContainText('魚隻數：站點內相對差異');
  await expect(section.locator('.calibration__caveat')).toContainText('時間不對齊');
  await expect(section.locator('.calibration__caveat')).toContainText('尚未做「調查前 12 個月最高 DHW」');
  await expect(section.locator('.calibration__provenance')).toContainText('NCEI');

  await section.locator('.calibration__region-details summary').click();
  await expect(section.locator('.calibration__region-table-wrap')).toBeVisible();
  await expect(
    section.locator('[data-calibration-region="abundance-belize-barrier-reef"]'),
  ).toContainText('+0.004');
  await expect(
    section.locator('[data-calibration-region="abundance-gbr-cairns"]'),
  ).toContainText('−0.079');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/simulation');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('[data-calibration-chart]')).toHaveCount(3);
  await expect(section.locator('[data-calibration-verdict]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});

test('AI page demo fallback and ocean guardrail work without a serverless API', async ({ page }) => {
  await page.goto('/ai');
  await expect(page.locator('.ai')).toHaveAttribute('data-ai-mode', 'demo');
  await expect(page.locator('.ai__status-pill')).toContainText('示範模式');

  const input = page.locator('.ai__input');
  await input.fill('為什麼深海沒有陽光？');
  await page.locator('.ai__send-btn').click();
  await expect(page.locator('.chat-message--ai')).toHaveCount(1);
  await expect(page.locator('.chat-message__badge--demo')).toHaveText('示範回覆');
  await expect(page.locator('.chat-message--ai .chat-message__bubble')).toContainText('深海');

  await input.fill('今天股市會漲嗎？');
  await page.locator('.ai__send-btn').click();
  await expect(page.locator('.chat-message--guardrail')).toHaveCount(1);
  await expect(page.locator('.chat-message__badge--guardrail')).toHaveText('海洋限定');

  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('oceanlens.ai.chat.v1') || '[]'),
  );
  expect(stored.length).toBe(4);
  expect(stored.at(-1).isGuardrail).toBe(true);
});


test('recently viewed species power the recent filter and account progress', async ({ page }) => {
  await page.goto('/species/manatee');
  await expect(page.locator('.species-detail__name')).toHaveText('海牛');
  await page.goto('/species/clownfish');
  await expect(page.locator('.species-detail__name')).toHaveText('小丑魚');

  await page.goto('/species?recent=1');
  await expect(page.locator('.species-card')).toHaveCount(2);
  await expect(page.locator('.species-card__name').first()).toHaveText('小丑魚');
  await expect(page.locator('.species__recent-toggle')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.species__intro-stats')).toContainText(/2\s*種已探索/);
  await expect(page.locator('.species__result-count')).toContainText('最近瀏覽');

  await page.locator('.species__recent-toggle').click();
  await expect(page.locator('.species__recent-toggle')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.species-card')).toHaveCount(24);

  await page.goto('/account');
  await expect(page.locator('.account__progress')).toContainText('2 / 356');
  await expect(page.locator('.account__progress-track')).toHaveAttribute('aria-valuenow', '2');
  await expect(page.locator('.account__progress a')).toHaveAttribute('href', '/species?recent=1');

  await page.getByRole('button', { name: '清除瀏覽紀錄' }).click();
  await expect(page.locator('.account__progress')).toContainText('0 / 356');
  expect(await page.evaluate(() => localStorage.getItem('oceanlens.recentlyViewed.v1'))).toBeNull();

  await page.goto('/species?recent=1');
  await expect(page.locator('.species__empty-title')).toHaveText('還沒有瀏覽紀錄');
});
