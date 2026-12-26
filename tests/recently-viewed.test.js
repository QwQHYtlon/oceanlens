import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('viewing history records order, deduplicates and clears locally', async () => {
  const store = new Map();
  const listeners = new Set();
  const originalWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    },
    addEventListener: () => {},
  };

  try {
    const moduleUrl = new URL('../src/hooks/useRecentlyViewed.js', import.meta.url);
    moduleUrl.searchParams.set('test', String(Date.now()));
    const {
      RECENTLY_VIEWED_STORAGE_KEY,
      RECENTLY_VIEWED_UPDATED_STORAGE_KEY,
      clearRecentlyViewed,
      getRecentlyViewedSnapshot,
      getRecentlyViewedUpdatedAt,
      normalizeRecentlyViewed,
      recordRecentlyViewed,
      subscribeRecentlyViewed,
    } = await import(moduleUrl.href);

    assert.deepEqual(normalizeRecentlyViewed(['manatee', 'manatee', '', 3, null, 'whale']), [
      'manatee',
      'whale',
    ]);
    assert.deepEqual(getRecentlyViewedSnapshot(), []);

    const unsubscribe = subscribeRecentlyViewed(() => listeners.add('changed'));
    recordRecentlyViewed('manatee');
    recordRecentlyViewed('clownfish');
    assert.deepEqual(getRecentlyViewedSnapshot(), ['clownfish', 'manatee']);
    assert.equal(JSON.parse(store.get(RECENTLY_VIEWED_STORAGE_KEY))[0], 'clownfish');
    assert.ok(getRecentlyViewedUpdatedAt() > 0);

    // Revisiting an old species moves it to the front without duplicating it.
    recordRecentlyViewed('manatee');
    assert.deepEqual(getRecentlyViewedSnapshot(), ['manatee', 'clownfish']);
    assert.equal(getRecentlyViewedSnapshot().length, 2);

    // Re-recording the current first item is a no-op.
    recordRecentlyViewed('manatee');
    assert.deepEqual(getRecentlyViewedSnapshot(), ['manatee', 'clownfish']);
    assert.ok(listeners.size >= 1);
    unsubscribe();

    clearRecentlyViewed();
    assert.deepEqual(getRecentlyViewedSnapshot(), []);
    assert.equal(store.has(RECENTLY_VIEWED_STORAGE_KEY), false);
    assert.equal(store.has(RECENTLY_VIEWED_UPDATED_STORAGE_KEY), false);
    assert.equal(getRecentlyViewedUpdatedAt(), 0);
  } finally {
    globalThis.window = originalWindow;
  }
});

test('recently viewed and learning progress are wired into species and account UI', () => {
  const detail = read('src/pages/SpeciesDetail.jsx');
  const species = read('src/pages/Species.jsx');
  const account = read('src/pages/Account.jsx');
  const hook = read('src/hooks/useRecentlyViewed.js');
  const css = read('src/pages/Species.css');
  const accountCss = read('src/pages/Account.css');

  assert.match(detail, /recordRecentlyViewed/);
  assert.match(hook, /oceanlens\.recentlyViewed\.v1/);
  assert.match(species, /useRecentlyViewed/);
  assert.match(species, /recentlyViewedOnly/);
  assert.match(species, /species__recent-toggle/);
  assert.match(species, /最近瀏覽/);
  assert.match(species, /種已探索/);
  assert.match(species, /emptyRecentHistory/);
  assert.match(css, /species__recent-toggle--active/);
  assert.match(account, /account__progress/);
  assert.match(account, /aria-valuenow=\{viewedCount\}/);
  assert.match(account, /\/species\?recent=1/);
  assert.match(account, /清除瀏覽紀錄/);
  assert.match(accountCss, /account__progress-track/);
});
