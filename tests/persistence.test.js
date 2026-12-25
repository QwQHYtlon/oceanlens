import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('favourites persist to localStorage and toggle on and off', async () => {
  const store = new Map();
  const originalWindow = globalThis.window;
  const fakeWindow = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    },
    addEventListener: () => {},
  };
  globalThis.window = fakeWindow;

  try {
    const moduleUrl = new URL('../src/hooks/useFavorites.js', import.meta.url);
    moduleUrl.searchParams.set('test', String(Date.now()));
    const { FAVORITES_STORAGE_KEY, getFavoritesSnapshot, toggleFavorite } =
      await import(moduleUrl.href);

    assert.deepEqual(getFavoritesSnapshot(), []);
    toggleFavorite('manatee');
    toggleFavorite('whale');
    assert.deepEqual(getFavoritesSnapshot(), ['manatee', 'whale']);
    assert.equal(store.get(FAVORITES_STORAGE_KEY), JSON.stringify(['manatee', 'whale']));

    toggleFavorite('manatee');
    assert.deepEqual(getFavoritesSnapshot(), ['whale']);
    toggleFavorite('whale');
    assert.deepEqual(getFavoritesSnapshot(), []);
    assert.equal(store.has(FAVORITES_STORAGE_KEY), false);
  } finally {
    globalThis.window = originalWindow;
  }
});

test('favourite controls and local chat history are wired into the UI', () => {
  const card = read('src/components/SpeciesCard/SpeciesCard.jsx');
  const detail = read('src/pages/SpeciesDetail.jsx');
  const species = read('src/pages/Species.jsx');
  const ai = read('src/pages/AI.jsx');

  assert.match(card, /useFavorites/);
  assert.match(card, /species-card__favorite/);
  assert.match(card, /aria-pressed=\{favorite\}/);
  assert.match(detail, /toggleFavorite\(species\.id\)/);
  assert.match(detail, /species-detail__favorite-button/);
  assert.match(species, /favoritesOnly/);
  assert.match(species, /我的收藏/);

  assert.match(ai, /CHAT_STORAGE_KEY = 'oceanlens\.ai\.chat\.v1'/);
  assert.match(ai, /loadStoredChatMessages/);
  assert.match(ai, /localStorage\.setItem/);
  assert.match(ai, /localStorage\.removeItem\(CHAT_STORAGE_KEY\)/);
});
