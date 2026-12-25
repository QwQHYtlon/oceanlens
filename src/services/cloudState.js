import { supabase } from '../lib/supabase';
import { normalizeFavoriteIds } from '../hooks/useFavorites';
import { normalizeChatMessages } from '../hooks/useChatHistory';

export const USER_STATE_TABLE = 'user_state';
export const SYNC_META_STORAGE_KEY = 'oceanlens.sync.meta.v1';

export const readSyncMeta = () => {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(SYNC_META_STORAGE_KEY) || 'null');
    if (!parsed || typeof parsed.userId !== 'string') return null;
    return {
      userId: parsed.userId,
      syncedAt: Number.isFinite(Number(parsed.syncedAt)) ? Number(parsed.syncedAt) : 0,
    };
  } catch {
    return null;
  }
};

export const writeSyncMeta = (meta) => {
  if (typeof window === 'undefined') return;
  try {
    if (!meta?.userId) {
      window.localStorage.removeItem(SYNC_META_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(
      SYNC_META_STORAGE_KEY,
      JSON.stringify({ userId: meta.userId, syncedAt: Number(meta.syncedAt) || 0 }),
    );
  } catch {
    // Sync still works for this tab; only "known user" detection is lost.
  }
};

const friendlySyncError = (error) => {
  const raw = error?.message || '同步失敗，請稍後再試。';
  if (/user_state/i.test(raw) || error?.code === '42P01') {
    return '找不到 user_state 資料表，請先在 Supabase SQL Editor 執行 supabase/schema.sql。';
  }
  if (/row-level security|permission denied|jwt|unauthorized|401/i.test(raw)) {
    return 'Supabase 權限不足或登入已失效，請重新登入後再試。';
  }
  return raw;
};

export const fetchUserState = async (userId) => {
  if (!supabase) throw new Error('Supabase 尚未設定。');
  const { data, error } = await supabase
    .from(USER_STATE_TABLE)
    .select('favorites, chat_history, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(friendlySyncError(error));
  if (!data) return null;

  return {
    favorites: normalizeFavoriteIds(data.favorites),
    chatHistory: normalizeChatMessages(data.chat_history),
    updatedAt: Date.parse(data.updated_at) || 0,
  };
};

export const saveUserState = async (userId, { favorites, chatHistory }) => {
  if (!supabase) throw new Error('Supabase 尚未設定。');
  const { error } = await supabase.from(USER_STATE_TABLE).upsert(
    {
      user_id: userId,
      favorites: normalizeFavoriteIds(favorites),
      chat_history: normalizeChatMessages(chatHistory),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (error) throw new Error(friendlySyncError(error));
};

export const getAuthErrorMessage = (error) => {
  const code = error?.code || '';
  const map = {
    invalid_credentials: '電子郵件或密碼不正確，請再試一次。',
    email_not_confirmed: '請先至信箱點擊確認連結，再回來登入。',
    user_already_exists: '這個電子郵件已經註冊過，請直接登入。',
    weak_password: '密碼強度不足，請使用至少 6 個字元。',
    over_email_send_rate_limit: '確認信寄送次數過多，請稍等幾分鐘再試。',
    over_request_rate_limit: '請求次數過多，請稍後再試。',
    email_address_invalid: '電子郵件格式不正確。',
  };
  return map[code] || error?.message || '操作失敗，請稍後再試。';
};
