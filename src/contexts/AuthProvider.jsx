import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './authContext';
import {
  applySyncedFavorites,
  getFavoritesSnapshot,
  getFavoritesUpdatedAt,
  subscribeFavorites,
} from '../hooks/useFavorites';
import {
  applySyncedChat,
  getChatSnapshot,
  getChatUpdatedAt,
  subscribeChat,
} from '../hooks/useChatHistory';
import {
  fetchUserState,
  getAuthErrorMessage,
  readSyncMeta,
  saveUserState,
  writeSyncMeta,
} from '../services/cloudState';
import {
  decideSyncAction,
  mergeChatMessages,
  mergeFavoriteIds,
} from '../services/syncLogic';

const SAVE_DEBOUNCE_MS = 450;

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'idle' : 'disabled');
  const [syncError, setSyncError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const hydratedUserIdRef = useRef(null);
  const syncRunningRef = useRef(false);
  const saveTimersRef = useRef({ favorites: null, chat: null });
  const sessionUserId = session?.user?.id ?? null;
  const user = session?.user ?? null;

  const clearSaveTimers = useCallback(() => {
    if (saveTimersRef.current.favorites) {
      clearTimeout(saveTimersRef.current.favorites);
      saveTimersRef.current.favorites = null;
    }
    if (saveTimersRef.current.chat) {
      clearTimeout(saveTimersRef.current.chat);
      saveTimersRef.current.chat = null;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session ?? null);
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });

    const { data: authSubscription } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession ?? null);
        setReady(true);
        if (!nextSession) {
          setSyncStatus('idle');
          setSyncError('');
          setLastSyncedAt(null);
        }
      },
    );

    return () => {
      active = false;
      authSubscription.subscription.unsubscribe();
    };
  }, []);

  const reconcileWithCloud = useCallback(
    async (userId) => {
      if (!supabase || !userId) return;
      if (syncRunningRef.current) return;

      syncRunningRef.current = true;
      hydratedUserIdRef.current = null;
      clearSaveTimers();
      setSyncStatus('syncing');
      setSyncError('');

      try {
        const cloud = await fetchUserState(userId);
        const meta = readSyncMeta();
        const knownUser = meta?.userId === userId;
        const anotherUser = Boolean(meta?.userId) && !knownUser;
        const localUpdatedAt = Math.max(getFavoritesUpdatedAt(), getChatUpdatedAt());
        const action = decideSyncAction({
          knownUser,
          localUpdatedAt,
          syncedAt: meta?.syncedAt || 0,
          cloudExists: Boolean(cloud),
        });

        if (action === 'adopt-cloud' && cloud) {
          const stamp = cloud.updatedAt || Date.now();
          applySyncedFavorites(cloud.favorites, stamp);
          applySyncedChat(cloud.chatHistory, stamp);
          const now = Date.now();
          writeSyncMeta({ userId, syncedAt: now });
          hydratedUserIdRef.current = userId;
          setLastSyncedAt(now);
          setSyncStatus('synced');
          return;
        }

        // Never copy another account's local data into this account. If the
        // new account has cloud data, adopt it; otherwise start this account
        // with an empty snapshot.
        if (anotherUser) {
          const stamp = cloud?.updatedAt || Date.now();
          applySyncedFavorites(cloud?.favorites || [], stamp);
          applySyncedChat(cloud?.chatHistory || [], stamp);
          if (!cloud) {
            await saveUserState(userId, { favorites: [], chatHistory: [] });
          }
          const now = Date.now();
          writeSyncMeta({ userId, syncedAt: now });
          hydratedUserIdRef.current = userId;
          setLastSyncedAt(now);
          setSyncStatus('synced');
          return;
        }

        let nextFavorites = getFavoritesSnapshot();
        let nextChat = getChatSnapshot();

        // First time this browser signs in: combine guest data with whatever is
        // already in the cloud instead of choosing one side.
        if (action === 'merge-and-upload' && cloud) {
          nextFavorites = mergeFavoriteIds(nextFavorites, cloud.favorites);
          nextChat = mergeChatMessages(nextChat, cloud.chatHistory);
        }

        const now = Date.now();
        applySyncedFavorites(nextFavorites, now);
        applySyncedChat(nextChat, now);
        await saveUserState(userId, {
          favorites: nextFavorites,
          chatHistory: nextChat,
        });

        writeSyncMeta({ userId, syncedAt: Date.now() });
        hydratedUserIdRef.current = userId;
        setLastSyncedAt(Date.now());
        setSyncStatus('synced');
      } catch (error) {
        setSyncStatus('error');
        setSyncError(error?.message || '同步失敗，請稍後再試。');
      } finally {
        syncRunningRef.current = false;
      }
    },
    [clearSaveTimers],
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    clearSaveTimers();
    hydratedUserIdRef.current = null;

    if (!sessionUserId) return undefined;

    // Defer so the async reconciliation's state updates happen outside the
    // effect body (and after React has finished the auth state commit).
    const syncTimer = setTimeout(() => reconcileWithCloud(sessionUserId), 0);
    return () => clearTimeout(syncTimer);
  }, [clearSaveTimers, reconcileWithCloud, sessionUserId]);

  // Any local change made while signed in is debounced into one snapshot upsert.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    const scheduleSave = (domain) => {
      const userId = hydratedUserIdRef.current;
      if (!userId) return;

      if (saveTimersRef.current[domain]) clearTimeout(saveTimersRef.current[domain]);
      setSyncStatus('syncing');
      saveTimersRef.current[domain] = setTimeout(async () => {
        saveTimersRef.current[domain] = null;
        if (hydratedUserIdRef.current !== userId) return;
        try {
          await saveUserState(userId, {
            favorites: getFavoritesSnapshot(),
            chatHistory: getChatSnapshot(),
          });
          const now = Date.now();
          writeSyncMeta({ userId, syncedAt: now });
          setLastSyncedAt(now);
          setSyncError('');
          setSyncStatus('synced');
        } catch (error) {
          setSyncStatus('error');
          setSyncError(error?.message || '同步失敗，請稍後再試。');
        }
      }, SAVE_DEBOUNCE_MS);
    };

    const unsubscribeFavorites = subscribeFavorites(() => scheduleSave('favorites'));
    const unsubscribeChat = subscribeChat(() => scheduleSave('chat'));

    return () => {
      unsubscribeFavorites();
      unsubscribeChat();
      clearSaveTimers();
    };
  }, [clearSaveTimers]);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error('Supabase 尚未設定，請先設定環境變數。');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw new Error(getAuthErrorMessage(error));
    setSession(data.session ?? null);
    return data;
  }, []);

  const signUp = useCallback(async (email, password) => {
    if (!supabase) throw new Error('Supabase 尚未設定，請先設定環境變數。');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/account`,
      },
    });
    if (error) throw new Error(getAuthErrorMessage(error));
    if (data.session) setSession(data.session);
    return data;
  }, []);

  const resendConfirmation = useCallback(async (email) => {
    if (!supabase) throw new Error('Supabase 尚未設定，請先設定環境變數。');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/account`,
      },
    });
    if (error) throw new Error(getAuthErrorMessage(error));
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(getAuthErrorMessage(error));
    setSession(null);
    setSyncStatus('idle');
    setSyncError('');
    setLastSyncedAt(null);
  }, []);

  const syncNow = useCallback(async () => {
    if (!supabase || !sessionUserId) return;
    await reconcileWithCloud(sessionUserId);
  }, [reconcileWithCloud, sessionUserId]);

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      ready,
      session,
      user,
      syncStatus,
      syncError,
      lastSyncedAt,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
      syncNow,
    }),
    [
      ready,
      session,
      user,
      syncStatus,
      syncError,
      lastSyncedAt,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
      syncNow,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

