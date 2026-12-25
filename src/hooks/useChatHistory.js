import { useSyncExternalStore } from 'react';

// Device-local chat history. AuthProvider syncs this snapshot to Supabase
// when a user is signed in and merges it on first login.
export const CHAT_STORAGE_KEY = 'oceanlens.ai.chat.v1';
export const CHAT_UPDATED_STORAGE_KEY = 'oceanlens.ai.chat.updatedAt.v1';
export const MAX_STORED_CHAT_MESSAGES = 40;

const EMPTY_CHAT = [];
let chatCache = null;
let chatUpdatedAtCache = null;
const listeners = new Set();

export const createChatMessageId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const normalizeChatMessages = (value) => {
  if (!Array.isArray(value)) return EMPTY_CHAT;

  const seen = new Set();
  const cleaned = [];

  for (const item of value) {
    if (!item || typeof item.text !== 'string' || typeof item.isUser !== 'boolean') continue;
    const rawId =
      typeof item.id === 'string' || typeof item.id === 'number' ? String(item.id).trim() : '';
    const id = rawId || createChatMessageId();
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const parsedTimestamp = Number(item.timestamp);
    cleaned.push({
      id,
      text: item.text,
      isUser: item.isUser,
      timestamp:
        Number.isFinite(parsedTimestamp) && parsedTimestamp > 0
          ? parsedTimestamp
          : Date.now(),
      isDemo: Boolean(item.isDemo),
      isGuardrail: Boolean(item.isGuardrail),
      isError: Boolean(item.isError),
    });
  }

  return cleaned.length
    ? cleaned.sort((a, b) => a.timestamp - b.timestamp).slice(-MAX_STORED_CHAT_MESSAGES)
    : EMPTY_CHAT;
};

const readStoredChat = () => {
  if (typeof window === 'undefined') return EMPTY_CHAT;
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return EMPTY_CHAT;
    const next = normalizeChatMessages(JSON.parse(raw));
    if (JSON.stringify(next) !== raw) {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(next));
    }
    return next;
  } catch {
    return EMPTY_CHAT;
  }
};

const readStoredChatUpdatedAt = () => {
  if (typeof window === 'undefined') return 0;
  try {
    const parsed = Number(window.localStorage.getItem(CHAT_UPDATED_STORAGE_KEY));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
};

export const getChatSnapshot = () => {
  if (chatCache === null) chatCache = readStoredChat();
  return chatCache;
};

export const getChatUpdatedAt = () => {
  if (chatUpdatedAtCache === null) chatUpdatedAtCache = readStoredChatUpdatedAt();
  return chatUpdatedAtCache;
};

export const subscribeChat = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const persistChat = (messages) => {
  try {
    if (messages.length === 0) {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    }
  } catch {
    // Keep working in memory when localStorage is unavailable.
  }
};

const persistChatUpdatedAt = (updatedAt) => {
  chatUpdatedAtCache = updatedAt;
  try {
    if (updatedAt > 0) {
      window.localStorage.setItem(CHAT_UPDATED_STORAGE_KEY, String(updatedAt));
    } else {
      window.localStorage.removeItem(CHAT_UPDATED_STORAGE_KEY);
    }
  } catch {
    // Keep the in-memory timestamp.
  }
};

export const setChatMessages = (updater) => {
  const current = getChatSnapshot();
  const nextValue = typeof updater === 'function' ? updater(current) : updater;
  const next = normalizeChatMessages(nextValue);
  chatCache = next;
  persistChat(next);
  persistChatUpdatedAt(Date.now());
  emitChange();
};

// Used by the cloud sync layer without bumping the local last-changed time.
export const applySyncedChat = (messages, updatedAt) => {
  const next = normalizeChatMessages(messages);
  chatCache = next;
  persistChat(next);
  persistChatUpdatedAt(Number.isFinite(Number(updatedAt)) ? Number(updatedAt) : 0);
  emitChange();
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (
      event.key !== CHAT_STORAGE_KEY &&
      event.key !== CHAT_UPDATED_STORAGE_KEY
    ) {
      return;
    }
    chatCache = null;
    chatUpdatedAtCache = null;
    emitChange();
  });
}

export const useChatHistory = () => {
  const messages = useSyncExternalStore(subscribeChat, getChatSnapshot, () => EMPTY_CHAT);
  return [messages, setChatMessages];
};
