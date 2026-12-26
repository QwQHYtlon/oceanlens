import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const AXE_TAGS = [...WCAG_TAGS, 'best-practice'];

const formatViolations = (violations) =>
  violations
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.nodes
          .slice(0, 3)
          .map((node) => node.target.join(' '))
          .join(', ')}`,
    )
    .join('\n');

const audit = async (page) => {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations, formatViolations(results.violations)).toEqual([]);
};

test('public routes have no automated WCAG A/AA violations', async ({ page }) => {
  test.setTimeout(120_000);
  const routes = [
    '/',
    '/species',
    '/species/manatee',
    '/species/coral',
    '/3d-models',
    '/simulation',
    '/ai',
    '/ar',
    '/explore',
    '/account',
  ];

  for (const route of routes) {
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await audit(page);
  }
});

test('interactive states keep automated WCAG A/AA compliance', async ({ page }) => {
  test.setTimeout(120_000);

  await page.goto('/ai', { waitUntil: 'networkidle' });
  await page.locator('.ai__input').fill('為什麼深海沒有陽光？');
  await page.locator('.ai__send-btn').click();
  await page.waitForSelector('.chat-message__badge--demo');
  await audit(page);

  await page.locator('.ai__input').fill('今天股市會漲嗎？');
  await page.locator('.ai__send-btn').click();
  await page.waitForSelector('.chat-message__badge--guardrail');
  await audit(page);

  await page.goto(
    '/simulation?temperature=31&pollution=55&plastic=40&name=%E7%8F%8A%E7%91%9A%E8%AD%A6%E6%88%92',
    { waitUntil: 'networkidle' },
  );
  await page.getByRole('button', { name: '儲存情境', exact: true }).click();
  await page.waitForSelector('.simulation__scenario-card');
  await audit(page);

  await page.goto('/species/manatee', { waitUntil: 'networkidle' });
  await page.locator('.creature-viewer__compare-toggle').click();
  await expect(page.locator('.creature-viewer')).toHaveAttribute('data-size-mode', 'real');
  await audit(page);

  await page.locator('.species-detail__ar-button').click();
  await page.waitForSelector('.ar-scene--fallback');
  await audit(page);
});
