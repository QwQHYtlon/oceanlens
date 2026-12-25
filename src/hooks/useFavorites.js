import { useSyncExternalStore } from 'react';

// Favourites are intentionally device-local for now. They survive refreshes
// and are shared across every SpeciesCard on the page through this tiny store.
// A future account layer can swap this storage without changing callers.
export const FAVORITES_STORAGE_KEY = 'oceanlens.favorites.v1';
export const FAVORITES_UPDATED_STORAGE_KEY = 'oceanlens.favorites.updatedAt.v1';

const EMPTY_FAVORITES = [];
let favoritesCache = null;
let favoritesUpdatedAtCache = null;
const listeners = new Set();

export const normalizeFavoriteIds = (value) => {
  if (!Array.isArray(value)) return EMPTY_FAVORITES;
  const clean = [...new Set(value.filter((id) => typeof id === 'string' && id.trim()))];
  return clean.length ? clean : EMPTY_FAVORITES;
};

const readStoredFavorites = () => {
  if (typeof window === 'undefined') return EMPTY_FAVORITES;
  try {
    return normalizeFavoriteIds(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) || '[]'));
  } catch {
    return EMPTY_FAVORITES;
  }
};

const readStoredFavoritesUpdatedAt = () => {
  if (typeof window === 'undefined') return 0;
  try {
    const parsed = Number(window.localStorage.getItem(FAVORITES_UPDATED_STORAGE_KEY));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

export const getFavoritesUpdatedAt = () => {
  if (favoritesUpdatedAtCache === null) {
    favoritesUpdatedAtCache = readStoredFavoritesUpdatedAt();
  }
  return favoritesUpdatedAtCache;
};

const persistFavorites = (favorites) => {
  try {
    if (favorites.length === 0) {
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
    } else {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    }
  } catch {
    // Private browsing / storage quotas: keep the in-memory favourite for this session.
  }
};

const persistFavoritesUpdatedAt = (updatedAt) => {
  favoritesUpdatedAtCache = updatedAt;
  try {
    if (updatedAt > 0) {
      window.localStorage.setItem(FAVORITES_UPDATED_STORAGE_KEY, String(updatedAt));
    } else {
      window.localStorage.removeItem(FAVORITES_UPDATED_STORAGE_KEY);
    }
  } catch {
    // Keep the in-memory timestamp when localStorage is unavailable.
  }
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

export const getFavoritesSnapshot = () => {
  if (favoritesCache === null) favoritesCache = readStoredFavorites();
  return favoritesCache;
};

export const subscribeFavorites = (listener) => {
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
  persistFavorites(next);
  persistFavoritesUpdatedAt(Date.now());
  emitChange();
};

// Used by the cloud sync layer after it has decided which version to keep.
// This must not bump the local "last changed" timestamp.
export const applySyncedFavorites = (favorites, updatedAt) => {
  const next = normalizeFavoriteIds(favorites);
  favoritesCache = next;
  persistFavorites(next);
  persistFavoritesUpdatedAt(Number.isFinite(Number(updatedAt)) ? Number(updatedAt) : 0);
  emitChange();
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (
      event.key !== FAVORITES_STORAGE_KEY &&
      event.key !== FAVORITES_UPDATED_STORAGE_KEY
    ) {
      return;
    }
    favoritesCache = null;
    favoritesUpdatedAtCache = null;
    emitChange();
  });
}

export const useFavorites = () => {
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    () => EMPTY_FAVORITES,
  );

  return {
    favorites,
    isFavorite: (speciesId) => favorites.includes(speciesId),
    toggleFavorite,
  };
};
