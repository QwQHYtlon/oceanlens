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
    const {
      FAVORITES_STORAGE_KEY,
      getFavoritesSnapshot,
      getFavoritesUpdatedAt,
      toggleFavorite,
    } = await import(moduleUrl.href);

    assert.deepEqual(getFavoritesSnapshot(), []);
    assert.equal(getFavoritesUpdatedAt(), 0);
    toggleFavorite('manatee');
    assert.ok(getFavoritesUpdatedAt() > 0);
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

  const chatStore = read('src/hooks/useChatHistory.js');
  assert.match(chatStore, /CHAT_STORAGE_KEY = 'oceanlens\.ai\.chat\.v1'/);
  assert.match(chatStore, /localStorage\.setItem/);
  assert.match(chatStore, /localStorage\.removeItem\(CHAT_STORAGE_KEY\)/);
  assert.match(ai, /useChatHistory/);
  assert.match(ai, /createChatMessageId/);
});

test('chat history persists, accepts cloud sync writes, and clears cleanly', async () => {
  const store = new Map();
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
    const moduleUrl = new URL('../src/hooks/useChatHistory.js', import.meta.url);
    moduleUrl.searchParams.set('test', String(Date.now()));
    const {
      CHAT_STORAGE_KEY,
      applySyncedChat,
      getChatSnapshot,
      getChatUpdatedAt,
      normalizeChatMessages,
      setChatMessages,
    } = await import(moduleUrl.href);

    // Legacy numeric ids remain valid and become string keys.
    const legacy = normalizeChatMessages([
      { id: 7, text: '舊訊息', isUser: true, timestamp: 100 },
    ]);
    assert.equal(legacy[0].id, '7');

    setChatMessages([{ id: '1', text: '你好', isUser: true, timestamp: 100 }]);
    let saved = JSON.parse(store.get(CHAT_STORAGE_KEY));
    assert.equal(saved.length, 1);
    assert.equal(saved[0].text, '你好');
    assert.ok(getChatUpdatedAt() > 0);

    applySyncedChat(
      [
        { id: 'cloud-1', text: '來自雲端', isUser: false, timestamp: 200 },
        { id: '1', text: '你好', isUser: true, timestamp: 100 },
      ],
      12345,
    );
    const merged = getChatSnapshot();
    assert.equal(merged.length, 2);
    assert.equal(merged[0].text, '你好');
    assert.equal(merged[1].text, '來自雲端');
    assert.equal(getChatUpdatedAt(), 12345);

    setChatMessages([]);
    assert.equal(store.has(CHAT_STORAGE_KEY), false);
    assert.deepEqual(getChatSnapshot(), []);
  } finally {
    globalThis.window = originalWindow;
  }
});
