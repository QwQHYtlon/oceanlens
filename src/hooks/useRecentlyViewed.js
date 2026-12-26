import { useSyncExternalStore } from 'react';

// Local viewing history. The complete visited list powers the "explored"
// progress count, while pages show only the most recent entries. Keeping this
// device-local matches favorites before sign-in; cloud sync can be added later.
export const RECENTLY_VIEWED_STORAGE_KEY = 'oceanlens.recentlyViewed.v1';
export const RECENTLY_VIEWED_UPDATED_STORAGE_KEY = 'oceanlens.recentlyViewed.updatedAt.v1';
export const RECENTLY_VIEWED_DISPLAY_LIMIT = 12;

const EMPTY_RECENTLY_VIEWED = [];
let recentCache = null;
let recentUpdatedAtCache = null;
const listeners = new Set();

export const normalizeRecentlyViewed = (value) => {
  if (!Array.isArray(value)) return EMPTY_RECENTLY_VIEWED;
  const seen = new Set();
  const clean = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const id = item.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    clean.push(id);
  }
  return clean.length ? clean : EMPTY_RECENTLY_VIEWED;
};

const readStoredRecentlyViewed = () => {
  if (typeof window === 'undefined') return EMPTY_RECENTLY_VIEWED;
  try {
    return normalizeRecentlyViewed(
      JSON.parse(window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY) || '[]'),
    );
  } catch {
    return EMPTY_RECENTLY_VIEWED;
  }
};

const readStoredUpdatedAt = () => {
  if (typeof window === 'undefined') return 0;
  try {
    const parsed = Number(window.localStorage.getItem(RECENTLY_VIEWED_UPDATED_STORAGE_KEY));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

export const getRecentlyViewedSnapshot = () => {
  if (recentCache === null) recentCache = readStoredRecentlyViewed();
  return recentCache;
};

export const getRecentlyViewedUpdatedAt = () => {
  if (recentUpdatedAtCache === null) recentUpdatedAtCache = readStoredUpdatedAt();
  return recentUpdatedAtCache;
};

const persistRecentlyViewed = (ids) => {
  try {
    if (ids.length === 0) {
      window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
    } else {
      window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(ids));
    }
  } catch {
    // Private browsing / storage quotas: keep the in-memory history.
  }
};

const persistUpdatedAt = (updatedAt) => {
  recentUpdatedAtCache = updatedAt;
  try {
    if (updatedAt > 0) {
      window.localStorage.setItem(RECENTLY_VIEWED_UPDATED_STORAGE_KEY, String(updatedAt));
    } else {
      window.localStorage.removeItem(RECENTLY_VIEWED_UPDATED_STORAGE_KEY);
    }
  } catch {
    // Keep the in-memory timestamp when localStorage is unavailable.
  }
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const subscribeRecentlyViewed = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const recordRecentlyViewed = (speciesId) => {
  if (typeof speciesId !== 'string' || !speciesId.trim()) return;
  const id = speciesId.trim();
  const current = getRecentlyViewedSnapshot();
  if (current[0] === id) return;
  const next = [id, ...current.filter((item) => item !== id)];
  recentCache = next;
  persistRecentlyViewed(next);
  persistUpdatedAt(Date.now());
  emitChange();
};

export const clearRecentlyViewed = () => {
  recentCache = EMPTY_RECENTLY_VIEWED;
  persistRecentlyViewed(EMPTY_RECENTLY_VIEWED);
  persistUpdatedAt(0);
  emitChange();
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (
      event.key !== RECENTLY_VIEWED_STORAGE_KEY &&
      event.key !== RECENTLY_VIEWED_UPDATED_STORAGE_KEY
    ) {
      return;
    }
    recentCache = null;
    recentUpdatedAtCache = null;
    emitChange();
  });
}

export const useRecentlyViewed = () => {
  const recentlyViewed = useSyncExternalStore(
    subscribeRecentlyViewed,
    getRecentlyViewedSnapshot,
    () => EMPTY_RECENTLY_VIEWED,
  );

  return {
    recentlyViewed,
    recentPreview: recentlyViewed.slice(0, RECENTLY_VIEWED_DISPLAY_LIMIT),
    recordView: recordRecentlyViewed,
    clearRecentlyViewed,
  };
};
