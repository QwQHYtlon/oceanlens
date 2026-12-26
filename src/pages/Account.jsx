import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  CloudOff,
  Heart,
  History,
  KeyRound,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Button from '../components/Button/Button';
import PageIntro from '../components/PageIntro/PageIntro';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../contexts/authContext';
import { useFavorites } from '../hooks/useFavorites';
import { useChatHistory } from '../hooks/useChatHistory';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import { speciesData } from '../data/speciesData';
import './Account.css';

const SYNC_LABELS = {
  disabled: { label: '未設定', tone: 'offline', text: 'Supabase 環境變數尚未設定。' },
  idle: { label: '待命', tone: 'idle', text: '登入後會自動同步。' },
  syncing: { label: '同步中', tone: 'syncing', text: '正在與 Supabase 同步收藏與對話。' },
  synced: { label: '已同步', tone: 'online', text: '收藏與 AI 對話已同步到雲端。' },
  error: { label: '同步失敗', tone: 'error', text: '同步失敗，本機資料仍然保留。' },
};

const formatTime = (value) => {
  if (!value) return '尚未同步';
  try {
    return new Date(value).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '剛剛';
  }
};

const Account = () => {
  useDocumentTitle('帳號與同步');
  const {
    configured,
    ready,
    user,
    syncStatus,
    syncError,
    lastSyncedAt,
    signIn,
    signUp,
    resendConfirmation,
    signOut,
    syncNow,
  } = useAuth();
  const { favorites } = useFavorites();
  const [messages] = useChatHistory();
  const { recentlyViewed, clearRecentlyViewed } = useRecentlyViewed();
  const speciesIds = new Set(speciesData.map((species) => species.id));
  const viewedCount = recentlyViewed.filter((id) => speciesIds.has(id)).length;
  const viewedPercent = Math.round((viewedCount / speciesData.length) * 100);
  const recentNames = recentlyViewed
    .slice(0, 4)
    .map((id) => speciesData.find((species) => species.id === id)?.name)
    .filter(Boolean);

  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [pendingEmail, setPendingEmail] = useState('');

  const syncInfo = SYNC_LABELS[syncStatus] || SYNC_LABELS.idle;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    setPendingEmail('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const cleanedEmail = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(cleanedEmail)) {
      setFeedback({ tone: 'error', text: '請輸入有效的電子郵件格式。' });
      return;
    }
    if (password.length < 6) {
      setFeedback({ tone: 'error', text: '密碼至少需要 6 個字元。' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    setPendingEmail('');

    try {
      if (mode === 'signin') {
        await signIn(cleanedEmail, password);
        setPassword('');
        setFeedback({ tone: 'success', text: '已登入，正在同步你的探索資料。' });
      } else {
        const data = await signUp(cleanedEmail, password);
        setPassword('');
        if (data?.session) {
          setFeedback({ tone: 'success', text: '帳號已建立並登入，正在同步你的探索資料。' });
        } else {
          setPendingEmail(cleanedEmail);
          setFeedback({
            tone: 'success',
            text: `確認信已寄到 ${cleanedEmail}。請點擊信中的連結完成驗證，之後即可登入。`,
          });
        }
      }
    } catch (error) {
      setFeedback({ tone: 'error', text: error.message || '登入失敗，請稍後再試。' });
      if ((error.message || '').includes('確認')) setPendingEmail(cleanedEmail);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!pendingEmail || submitting) return;
    setSubmitting(true);
    try {
      await resendConfirmation(pendingEmail);
      setFeedback({ tone: 'success', text: '確認信已重新寄出，請檢查收件匣與垃圾郵件資料夾。' });
    } catch (error) {
      setFeedback({ tone: 'error', text: error.message || '重寄失敗，請稍後再試。' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await signOut();
      setFeedback({ tone: 'success', text: '已登出。本機的收藏與對話仍會保留，可繼續以訪客模式使用。' });
    } catch (error) {
      setFeedback({ tone: 'error', text: error.message || '登出失敗，請稍後再試。' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncNow = async () => {
    if (submitting || syncStatus === 'syncing') return;
    setSubmitting(true);
    try {
      await syncNow();
    } catch (error) {
      setFeedback({ tone: 'error', text: error.message || '同步失敗，請稍後再試。' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="account">
      <div className="container">
        <PageIntro
          eyebrow="Account & sync"
          title="把探索，帶著走。"
          description="登入 OceanLens，讓收藏的海洋生物與 AI 科普對話同步到你的其他裝置。沒有帳號時，所有功能仍可照常使用，資料會留在這台裝置。"
        >
          <div className="account__intro-badge">
            <Cloud size={18} aria-hidden="true" />
            <div>
              <span>Supabase · 雲端同步</span>
              <strong>{!configured ? '尚未設定 Supabase' : user ? '已登入，自動同步中' : '登入後跨裝置保留'}</strong>
            </div>
          </div>
        </PageIntro>

        <div className="account__layout">
          <section className="account__panel" aria-label="帳號與同步設定">
            {!configured ? (
              <div className="account__setup">
                <span className="account__kicker">Setup required</span>
                <h2 className="account__title">Supabase 尚未設定</h2>
                <p className="account__lead">
                  收藏與 AI 對話目前仍會保存在本機。要啟用跨裝置同步，請完成以下設定：
                </p>
                <ol className="account__setup-steps">
                  <li>建立 Supabase 專案，並在 SQL Editor 執行 <code>supabase/schema.sql</code>。</li>
                  <li>
                    在 Vercel 的 Environment Variables 新增：
                    <pre className="account__setup-code">
                      VITE_SUPABASE_URL=你的 Project URL{'\n'}
                      VITE_SUPABASE_ANON_KEY=你的 anon public key
                    </pre>
                  </li>
                  <li>重新部署後回到此頁登入。詳細步驟見 <code>supabase/README.md</code>。</li>
                </ol>
                <p className="account__fineprint">
                  Anon key 是公開設計的用戶端金鑰；真正保護資料的是資料表的 Row Level Security。不要把
                  service_role key 放進 Vite 環境變數。
                </p>
                <Link to="/species" className="account__text-link">
                  先去逛海洋生物
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : !ready ? (
              <div className="account__loading" role="status">
                <LoaderCircle size={20} className="account__spin" aria-hidden="true" />
                正在確認登入狀態…
              </div>
            ) : user ? (
              <div className="account__profile">
                <div className="account__profile-top">
                  <span className="account__avatar" aria-hidden="true">
                    <UserRound size={25} />
                  </span>
                  <div>
                    <span className="account__kicker">Signed in</span>
                    <h2 className="account__title">你的 OceanLens 帳號</h2>
                    <p className="account__email">{user.email}</p>
                  </div>
                </div>

                <div className={`account__sync account__sync--${syncInfo.tone}`} role="status">
                  <span className="account__sync-dot" aria-hidden="true" />
                  <div>
                    <strong>{syncInfo.label}</strong>
                    <p>
                      {syncStatus === 'error' && syncError ? syncError : syncInfo.text}
                    </p>
                    <small>上次同步：{formatTime(lastSyncedAt)}</small>
                  </div>
                </div>

                <div className="account__stats" aria-label="已同步資料">
                  <div className="account__stat">
                    <Heart size={16} aria-hidden="true" />
                    <strong>{favorites.length}</strong>
                    <span>已收藏物種</span>
                  </div>
                  <div className="account__stat">
                    <MessageSquare size={16} aria-hidden="true" />
                    <strong>{messages.length}</strong>
                    <span>AI 對話訊息</span>
                  </div>
                </div>

                <div className="account__actions">
                  <Button
                    variant="primary"
                    size="large"
                    onClick={handleSyncNow}
                    disabled={submitting || syncStatus === 'syncing'}
                  >
                    <RefreshCw
                      size={17}
                      aria-hidden="true"
                      className={syncStatus === 'syncing' ? 'account__spin' : ''}
                    />
                    {syncStatus === 'syncing' ? '同步中…' : '立即同步'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="large"
                    onClick={handleSignOut}
                    disabled={submitting}
                  >
                    <LogOut size={17} aria-hidden="true" />
                    登出
                  </Button>
                </div>

                {feedback && (
                  <p
                    className={`account__feedback account__feedback--${feedback.tone}`}
                    role="status"
                    aria-live="polite"
                  >
                    {feedback.text}
                  </p>
                )}
                {syncStatus === 'error' && syncError && (
                  <p className="account__hint">
                    若持續失敗，請確認 Supabase 已執行 <code>supabase/schema.sql</code>，且環境變數與重新部署皆完成。
                  </p>
                )}
              </div>
            ) : (
              <div className="account__auth">
                <span className="account__kicker">Welcome aboard</span>
                <h2 className="account__title">
                  {mode === 'signin' ? '登入以同步你的探索' : '建立你的 OceanLens 帳號'}
                </h2>
                <p className="account__lead">
                  登入後會同步收藏與 AI 對話。第一次登入時，會把這台裝置上的本機資料合併到你的雲端帳號。
                </p>

                <div className="account__tabs" role="group" aria-label="登入或建立帳號">
                  <button
                    type="button"
                    className={`account__tab ${mode === 'signin' ? 'account__tab--active' : ''}`}
                    onClick={() => switchMode('signin')}
                    aria-pressed={mode === 'signin'}
                  >
                    登入
                  </button>
                  <button
                    type="button"
                    className={`account__tab ${mode === 'signup' ? 'account__tab--active' : ''}`}
                    onClick={() => switchMode('signup')}
                    aria-pressed={mode === 'signup'}
                  >
                    建立帳號
                  </button>
                </div>

                <form className="account__form" onSubmit={handleSubmit} noValidate>
                  <div className="account__field">
                    <label htmlFor="account-email">電子郵件</label>
                    <div className="account__input-wrap">
                      <Mail size={16} aria-hidden="true" />
                      <input
                        id="account-email"
                        className="account__input"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="account__field">
                    <label htmlFor="account-password">密碼</label>
                    <div className="account__input-wrap">
                      <KeyRound size={16} aria-hidden="true" />
                      <input
                        id="account-password"
                        className="account__input"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder={mode === 'signup' ? '至少 6 個字元' : '輸入密碼'}
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        minLength={6}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    className="account__submit"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <LoaderCircle size={17} className="account__spin" aria-hidden="true" />
                    ) : mode === 'signin' ? (
                      <Lock size={16} aria-hidden="true" />
                    ) : (
                      <UserRound size={17} aria-hidden="true" />
                    )}
                    {submitting ? '處理中…' : mode === 'signin' ? '登入並同步' : '建立帳號'}
                  </Button>
                </form>

                {feedback && (
                  <p
                    className={`account__feedback account__feedback--${feedback.tone}`}
                    role="status"
                    aria-live="polite"
                  >
                    {feedback.text}
                  </p>
                )}

                {pendingEmail && (
                  <button
                    type="button"
                    className="account__resend"
                    onClick={handleResend}
                    disabled={submitting}
                  >
                    沒收到信？重新寄送確認信
                  </button>
                )}

                <p className="account__fineprint">
                  登入即表示你了解 OceanLens 會透過 Supabase 儲存你的收藏與對話紀錄。密碼由 Supabase Auth
                  保管，OceanLens 不會看到你的密碼。
                </p>
              </div>
            )}
          </section>

          <aside className="account__aside" aria-label="同步內容說明">
            <div className="account__card">
              <span className="account__kicker">What syncs</span>
              <h2 className="account__card-title">會同步的內容</h2>
              <ul className="account__list">
                <li className="account__list-item">
                  <Heart size={16} aria-hidden="true" />
                  <span>
                    <strong>收藏物種</strong>
                    <br />
                    在物種卡片或詳情頁按愛心，登入後同步到所有裝置。
                  </span>
                </li>
                <li className="account__list-item">
                  <MessageSquare size={16} aria-hidden="true" />
                  <span>
                    <strong>AI 科普對話</strong>
                    <br />
                    包含提問、回覆與時間；重新整理或換裝置都能接續。
                  </span>
                </li>
                <li className="account__list-item">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>
                    <strong>只屬於你的資料</strong>
                    <br />
                    Supabase Row Level Security 只允許本人讀寫自己的資料。
                  </span>
                </li>
              </ul>
            </div>

            <div className="account__card account__card--local">
              <span className="account__kicker">On this device</span>
              <h2 className="account__card-title">本機目前有</h2>
              <div className="account__local-counts">
                <span>
                  <Heart size={14} aria-hidden="true" /> {favorites.length} 個收藏
                </span>
                <span>
                  <MessageSquare size={14} aria-hidden="true" /> {messages.length} 則對話
                </span>
                <span>
                  <History size={14} aria-hidden="true" /> {viewedCount} 種已探索
                </span>
              </div>
              <div className="account__progress">
                <div className="account__progress-head">
                  <span>探索進度 · 此裝置</span>
                  <strong>{viewedCount} / {speciesData.length}</strong>
                </div>
                <div
                  className="account__progress-track"
                  role="progressbar"
                  aria-label="已探索物種進度"
                  aria-valuemin={0}
                  aria-valuemax={speciesData.length}
                  aria-valuenow={viewedCount}
                >
                  <span style={{ width: `${viewedPercent}%` }} />
                </div>
                {recentNames.length > 0 ? (
                  <p className="account__progress-recent">
                    最近瀏覽：{recentNames.join('、')}
                    {recentlyViewed.length > recentNames.length ? '…' : ''}
                  </p>
                ) : (
                  <p className="account__progress-recent">
                    打開任一物種詳情頁後，這裡會開始記錄你的探索進度。
                  </p>
                )}
                <div className="account__progress-actions">
                  {viewedCount > 0 && (
                    <Link to="/species?recent=1" className="account__inline-link">
                      查看最近瀏覽
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </Link>
                  )}
                  {recentlyViewed.length > 0 && (
                    <button
                      type="button"
                      className="account__progress-clear"
                      onClick={clearRecentlyViewed}
                    >
                      清除瀏覽紀錄
                    </button>
                  )}
                </div>
              </div>
              <p className="account__fineprint account__fineprint--local">
                尚未登入時，這些資料會留在這台裝置的瀏覽器。登入後會合併到雲端；登出後仍可繼續以訪客模式使用。
              </p>
              {!configured && (
                <span className="account__offline-tag">
                  <CloudOff size={14} aria-hidden="true" /> 目前僅本機
                </span>
              )}
            </div>

            <div className="account__card account__card--note">
              <span className="account__kicker">Good to know</span>
              <p className="account__fineprint">
                想先看看有哪些物種可以收藏？
                <Link to="/species" className="account__inline-link">
                  前往海洋生物圖鑑
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </p>
              <p className="account__fineprint">
                或用 AI 問一個海洋問題：
                <Link to="/ai" className="account__inline-link">
                  前往 AI 科普助手
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </p>
            </div>

            {user && (
              <div className="account__card account__verified">
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>已登入並啟用雲端同步</span>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Account;
