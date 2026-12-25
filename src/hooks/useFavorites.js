import { useSyncExternalStore } from 'react';

// Favourites are intentionally device-local for now. They survive refreshes
// and are shared across every SpeciesCard on the page through this tiny store.
// A future account layer can swap this storage without changing callers.
export const FAVORITES_STORAGE_KEY = 'oceanlens.favorites.v1';

const EMPTY_FAVORITES = [];
let favoritesCache = null;
const listeners = new Set();

const readStoredFavorites = () => {
  if (typeof window === 'undefined') return EMPTY_FAVORITES;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return EMPTY_FAVORITES;
    const clean = [...new Set(parsed.filter((id) => typeof id === 'string' && id.trim()))];
    return clean.length ? clean : EMPTY_FAVORITES;
  } catch {
    return EMPTY_FAVORITES;
  }
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const getFavoritesSnapshot = () => {
  if (favoritesCache === null) favoritesCache = readStoredFavorites();
  return favoritesCache;
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const toggleFavorite = (speciesId) => {
  if (typeof speciesId !== 'string' || !speciesId) return;
  const current = getFavoritesSnapshot();
  const next = current.includes(speciesId)
    ? current.filter((id) => id !== speciesId)
    : [...current, speciesId];
  favoritesCache = next;
  try {
    if (next.length === 0) {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
    } else {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Private browsing / storage quotas: keep the in-memory favourite for this session.
  }
  emitChange();
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== FAVORITES_STORAGE_KEY) return;
    favoritesCache = null;
    emitChange();
  });
}

export const useFavorites = () => {
  const favorites = useSyncExternalStore(
    subscribe,
    getFavoritesSnapshot,
    () => EMPTY_FAVORITES,
  );

  return {
    favorites,
    isFavorite: (speciesId) => favorites.includes(speciesId),
    toggleFavorite,
  };
};
