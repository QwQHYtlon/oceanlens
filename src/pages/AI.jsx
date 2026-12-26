import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle2,
  CircleAlert,
  Droplets,
  Fish,
  FlaskConical,
  Info,
  RotateCcw,
  Send,
  Shell,
  Square,
  Sparkles,
  Waves,
} from 'lucide-react';
import ChatMessage from '../components/ChatMessage/ChatMessage';
import OceanAiMark from '../components/OceanAiMark/OceanAiMark';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { createChatMessageId, useChatHistory } from '../hooks/useChatHistory';
import { aiService } from '../services/aiService';
import { speciesData } from '../data/speciesData';
import { getSpecies3DModel } from '../data/species3D';
import './AI.css';

const PRIMARY_QUESTION_COUNT = 4;

const KNOWLEDGE_RECOMMENDATIONS = [
  {
    id: 'deep-sea-light',
    tag: '深度科學',
    title: '海水如何奪走深海的陽光',
    summary: '光線在 200 公尺內幾乎消失；認識無光世界中的發光生命與適應方式。',
    to: '/explore',
    action: '潛入深度探索',
    icon: Waves,
    tone: 'mint',
  },
  {
    id: 'coral-animal',
    tag: '珊瑚礁',
    title: '珊瑚不是植物，是動物',
    summary: '珊瑚蟲、共生藻與碳酸鈣骨骼，一起建造海底最熱鬧的城市。',
    to: '/species/coral',
    action: '認識珊瑚',
    icon: Shell,
    tone: 'sand',
  },
  {
    id: 'ocean-pollution',
    tag: '海洋壓力',
    title: '污染如何沿著食物網放大',
    summary: '從優養化到微塑膠，理解污染物質如何改變整片海洋生態。',
    to: '/simulation',
    action: '前往模擬實驗室',
    icon: Droplets,
    tone: 'coral',
  },
];

const FEATURED_SPECIES_IDS = ['whale', 'anglerfish', 'coral'];

const EXPLORE_LINKS = [
  { to: '/explore', label: '深度探索', caption: '0m → 10,994m', icon: Waves },
  { to: '/3d-models', label: '3D 圖鑑', caption: '旋轉觀察 356 種生物', icon: Box },
  { to: '/simulation', label: '生態模擬', caption: '測試海洋的壓力', icon: FlaskConical },
  { to: '/species', label: '生物圖鑑', caption: '探索海洋生命', icon: Fish },
];

const getSpeciesThumbnail = (speciesId) => {
  const config = getSpecies3DModel(speciesId);
  if (!config?.model) return null;
  return `/species-thumbs/${config.model.split('/').pop().replace(/\.glb$/i, '.webp')}`;
};

const featuredSpecies = FEATURED_SPECIES_IDS.map((id) =>
  speciesData.find((species) => species.id === id),
).filter(Boolean);

const getStatusCopy = (apiStatus) => {
  switch (apiStatus.state) {
    case 'configured': {
      const providerName = apiStatus.providerLabel || 'AI 服務';
      return {
        label: 'AI 已連線',
        tone: 'online',
        title: 'AI 服務已連線',
        body: `已接上 ${providerName}（${apiStatus.model || 'AI 模型'}）；回覆${apiStatus.streaming ? '以 SSE 逐字串流顯示' : '以一般回應顯示'}，並限定在海洋與水域科學。`,
        note: 'AI 已連線 · 回覆僅供科普參考',
      };
    }
    case 'offline':
      return {
        label: 'AI 離線',
        tone: 'offline',
        title: '無法連線至 AI 服務',
        body: '目前未能連線至 AI 服務；送出問題時會顯示錯誤，不會假裝已取得回覆。',
        note: 'AI 服務目前離線',
      };
    case 'demo':
      return {
        label: '示範模式',
        tone: 'demo',
        title: '示範模式 · 尚未接入真正 AI API',
        body: '目前未偵測到可用的 AI API，回覆來自策劃好的海洋 Mock 問答，不會送到外部模型。',
        note: '示範模式 · 策劃好的海洋 Mock 問答',
      };
    case 'checking':
    default:
      return {
        label: '檢查連線中',
        tone: 'checking',
        title: '正在確認 AI 服務',
        body: '正在確認是否可使用即時 AI 服務。',
        note: '正在確認 AI 服務',
      };
  }
};

const WelcomeScreen = ({ questions, onAsk, disabled, modeNote }) => {
  const [moreQuestionsOpen, setMoreQuestionsOpen] = useState(false);
  const primaryQuestions = questions.slice(0, PRIMARY_QUESTION_COUNT);
  const moreQuestions = questions.slice(PRIMARY_QUESTION_COUNT);

  return (
    <div className="ai__welcome">
      <div className="ai__welcome-aura" aria-hidden="true" />
      <div className="ai__welcome-mark">
        <OceanAiMark size={76} />
      </div>
      <span className="ai__welcome-eyebrow">OceanLens AI · 海洋科普助手</span>
      <h2 className="ai__welcome-title">你好！我是 OceanLens AI 海洋科普助手。</h2>
      <p className="ai__welcome-subtitle">今天想探索什麼海洋知識？</p>
      <p className="ai__welcome-hint">從常見問題開始，或直接輸入你的海洋疑問。只回答海洋與水域科學。</p>

      <div className="ai__suggested-head">
        <span className="ai__suggested-label">
          <Sparkles size={13} aria-hidden="true" />
          Suggested Questions
        </span>
        <span className="ai__suggested-count">4 個精選問題</span>
      </div>

      <div className="ai__suggested-grid" role="group" aria-label="Suggested Questions">
        {primaryQuestions.map((question, index) => (
          <button
            key={question}
            type="button"
            className="ai__question-card"
            onClick={() => onAsk(question)}
            disabled={disabled}
          >
            <span className="ai__question-index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="ai__question-text">{question}</span>
            <ArrowUpRight className="ai__question-arrow" size={15} aria-hidden="true" />
          </button>
        ))}
      </div>

      {moreQuestions.length > 0 && (
        <div className="ai__more-questions">
          <button
            type="button"
            className="ai__more-toggle"
            onClick={() => setMoreQuestionsOpen((open) => !open)}
            aria-expanded={moreQuestionsOpen}
            aria-controls={moreQuestionsOpen ? 'ai-more-questions' : undefined}
          >
            <span className="ai__more-icon" aria-hidden="true">
              {moreQuestionsOpen ? '−' : '+'}
            </span>
            更多常見問題
            <span className="ai__more-count">{moreQuestions.length}</span>
          </button>
          {moreQuestionsOpen && (
            <div className="ai__more-list" id="ai-more-questions">
              {moreQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="ai__more-btn"
                  onClick={() => onAsk(question)}
                  disabled={disabled}
                >
                  {question}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="ai__welcome-mode">
        <span className="ai__welcome-mode-dot" aria-hidden="true" />
        {modeNote}
      </p>
    </div>
  );
};

const TypingIndicator = () => (
  <div className="ai__loading" role="status" aria-label="OceanLens AI 正在整理海洋資料">
    <div className="chat-message__avatar" aria-hidden="true">
      <OceanAiMark size={30} />
    </div>
    <div className="ai__loading-content">
      <span className="ai__loading-sender">OceanLens AI</span>
      <div className="ai__loading-bubble">
        <span className="ai__loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="ai__loading-text">正在整理海洋資料…</span>
      </div>
    </div>
  </div>
);

const AI = () => {
  useDocumentTitle('AI 海洋科普助手');
  const [searchParams] = useSearchParams();
  const messagesRef = useRef(null);
  const inputRef = useRef(null);
  const [messages, setMessages] = useChatHistory();
  const [input, setInput] = useState(() => (searchParams.get('q') || '').slice(0, 300));
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState({
    state: 'checking',
    configured: false,
    provider: null,
    providerLabel: '',
    model: 'deepseek-chat',
    streaming: false,
  });
  const [streamingText, setStreamingText] = useState('');
  const streamAbortRef = useRef(null);

  const suggestedQuestions = aiService.getSuggestedQuestions();
  const status = getStatusCopy(apiStatus);
  const NoteIcon =
    status.tone === 'online'
      ? CheckCircle2
      : status.tone === 'offline'
        ? CircleAlert
        : Info;

  const serviceSubtitle =
    status.tone === 'online'
      ? `${apiStatus.providerLabel ? `${apiStatus.providerLabel} · ` : ''}${apiStatus.model || 'AI 模型'}${apiStatus.streaming ? ' · 串流' : ''} · 海洋知識限定`
      : status.tone === 'demo'
        ? '示範模式 · 策劃好的 Mock 問答'
        : status.tone === 'offline'
          ? 'AI 服務離線 · 回覆可能失敗'
          : '正在確認 AI 服務';

  const createMessage = (text, isUser, extra = {}) => ({
    id: createChatMessageId(),
    text,
    isUser,
    timestamp: Date.now(),
    ...extra,
  });

  useEffect(() => {
    const question = searchParams.get('q');
    if (question) setInput(question.slice(0, 300));
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    aiService.getStatus().then((nextStatus) => {
      if (active) setApiStatus(nextStatus);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(
    () => () => {
      streamAbortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (messages.length === 0) {
      container.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion || isLoading ? 'auto' : 'smooth',
    });
  }, [messages, isLoading, streamingText]);

  const handleSend = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || isLoading) return;

    const history = messages
      .filter((message) => !message.isGuardrail && !message.isError && !message.isDemo)
      .slice(-8)
      .map((message) => ({
        role: message.isUser ? 'user' : 'assistant',
        content: message.text,
      }));

    const userMessage = createMessage(text, true);
    setInput('');
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setStreamingText('');
    const controller = new AbortController();
    streamAbortRef.current = controller;

    try {
      const result = await aiService.sendMessageStream(text, history, {
        signal: controller.signal,
        onDelta: (_delta, fullText) => setStreamingText(fullText),
      });
      setMessages((prev) => [
        ...prev,
        createMessage(result.response, false, {
          isDemo: result.isDemo,
          isGuardrail: result.blocked,
        }),
      ]);

      if (result.isDemo) {
        setApiStatus({
          state: 'demo',
          configured: false,
          provider: 'demo',
          providerLabel: '示範模式',
          model: 'demo',
          streaming: false,
        });
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;

      // If the stream already delivered part of an answer, keep that text as
      // an assistant message before the error notice instead of discarding it.
      const partialText =
        typeof error?.partialText === 'string' ? error.partialText.trim() : '';
      if (partialText) {
        setMessages((prev) => [...prev, createMessage(partialText, false)]);
      }

      setMessages((prev) => [
        ...prev,
        createMessage(
          error?.message || '抱歉，目前無法取得回覆。請稍後再試一次。',
          false,
          { isError: true },
        ),
      ]);
      if (error?.code === 'NETWORK_ERROR') {
        setApiStatus((prev) => ({ ...prev, state: 'offline' }));
      }
    } finally {
      if (streamAbortRef.current === controller) streamAbortRef.current = null;
      setIsLoading(false);
      setStreamingText('');
    }
  };

  const handleStop = () => {
    if (!isLoading) return;
    const partial = streamingText.trim();
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    // Keep whatever was already streamed; if the user stops before the first
    // token, leave a short note so the turn is not left without an answer.
    setMessages((prev) => [
      ...prev,
      createMessage(partial || '已停止生成。', false),
    ]);
    setStreamingText('');
    setIsLoading(false);
  };

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    if (event.nativeEvent?.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    handleSend();
  };

  const handleClear = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setStreamingText('');
    setIsLoading(false);
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div className="ai" data-ai-mode={apiStatus.state}>
      <div className="container">
        <header className="ai__page-head">
          <div className="ai__page-copy">
            <span className="eyebrow ai__page-eyebrow">OceanLens AI · Marine Science Guide</span>
            <h1 className="ai__page-title">OceanLens AI 海洋科普助手</h1>
            <p className="ai__page-desc">
              從無光的深海到繽紛的珊瑚礁，把好奇心的問題交給專注於海洋科學的 AI，讓探索潛得更深。
            </p>
          </div>

          <div className={`ai__mode-card ai__mode-card--${status.tone}`}>
            <span className="ai__mode-card-icon" aria-hidden="true">
              <NoteIcon size={19} />
            </span>
            <div>
              <span className="ai__mode-card-kicker">AI service · 服務狀態</span>
              <strong>{status.title}</strong>
              <p>{status.body}</p>
            </div>
          </div>
        </header>

        <div className="ai__layout">
          <section className="ai__chat" aria-label="AI 海洋科普對話">
            <div className="ai__chat-card">
              <header className="ai__chat-header">
                <div className="ai__chat-identity">
                  <span className="ai__chat-mark">
                    <OceanAiMark size={38} />
                  </span>
                  <div>
                    <div className="ai__chat-name-row">
                      <strong>OceanLens AI</strong>
                      <span className="ai__chat-scope">海洋知識限定</span>
                    </div>
                    <span className="ai__chat-subtitle">{serviceSubtitle}</span>
                  </div>
                </div>

                <div className="ai__chat-tools">
                  <span className={`ai__status-pill ai__status-pill--${status.tone}`}>
                    <span className="ai__status-dot" aria-hidden="true" />
                    {status.label}
                  </span>
                  <button
                    type="button"
                    className="ai__clear-btn"
                    onClick={handleClear}
                    disabled={messages.length === 0}
                    aria-label="清除對話"
                    title="清除對話"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>清除對話</span>
                  </button>
                </div>
              </header>

              <div
                className={`ai__messages ${messages.length === 0 ? 'ai__messages--welcome' : ''}`}
                ref={messagesRef}
                role={messages.length > 0 ? 'log' : undefined}
                aria-live={messages.length > 0 ? 'polite' : undefined}
                aria-relevant={messages.length > 0 ? 'additions' : undefined}
                aria-busy={isLoading}
              >
                {messages.length === 0 ? (
                  <WelcomeScreen
                    questions={suggestedQuestions}
                    onAsk={handleSend}
                    disabled={isLoading}
                    modeNote={status.note}
                  />
                ) : (
                  messages.map((message) => (
                    <ChatMessage
                      key={message.id}
                      message={message.text}
                      isUser={message.isUser}
                      isDemo={message.isDemo}
                      isGuardrail={message.isGuardrail}
                      isError={message.isError}
                      timestamp={message.timestamp}
                    />
                  ))
                )}
                {isLoading && streamingText && (
                  <ChatMessage message={streamingText} isStreaming />
                )}
                {isLoading && !streamingText && <TypingIndicator />}
              </div>

              <div className="ai__input-area">
                <div className="ai__input-wrap">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="問一個海洋問題…"
                    className="ai__input"
                    rows={2}
                    maxLength={300}
                    disabled={isLoading}
                    aria-label="輸入你的海洋問題"
                  />
                  <div className="ai__input-meta">
                    <span>Enter 送出 · Shift + Enter 換行</span>
                    <span>{input.length}/300</span>
                  </div>
                </div>
                {isLoading ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="ai__send-btn ai__send-btn--stop"
                    aria-label="停止生成回覆"
                    title="停止生成回覆"
                  >
                    <Square size={14} fill="currentColor" aria-hidden="true" />
                    <span>停止</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={!input.trim()}
                    className="ai__send-btn"
                    aria-label="Send — 送出訊息"
                    title="送出訊息"
                  >
                    <Send size={17} aria-hidden="true" />
                    <span>Send</span>
                  </button>
                )}
              </div>
            </div>

            <div className="ai__chat-foot">
              <p className="ai__disclaimer">
                OceanLens AI 以繁體中文提供海洋科普，回覆僅供學習參考，重要決策請查證專業資料。對話會儲存在此裝置，可用「清除對話」刪除。
              </p>
              <span className="ai__chat-foot-mode">{status.note}</span>
            </div>
          </section>

          <aside className="ai__sidebar" aria-label="海洋知識推薦與探索入口">
            <div className="ai__sidebar-card">
              <section className="ai__sidebar-section" aria-labelledby="ai-knowledge-title">
                <div className="ai__sidebar-head">
                  <div>
                    <span className="ai__sidebar-eyebrow">Knowledge picks</span>
                    <h2 className="ai__sidebar-title" id="ai-knowledge-title">海洋知識推薦</h2>
                  </div>
                  <BookOpen size={17} aria-hidden="true" />
                </div>
                <div className="ai__knowledge-list">
                  {KNOWLEDGE_RECOMMENDATIONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.id}
                        to={item.to}
                        className={`ai__knowledge-card ai__knowledge-card--${item.tone}`}
                      >
                        <span className="ai__knowledge-icon" aria-hidden="true">
                          <Icon size={16} />
                        </span>
                        <span className="ai__knowledge-body">
                          <span className="ai__knowledge-tag">{item.tag}</span>
                          <strong className="ai__knowledge-title">{item.title}</strong>
                          <span className="ai__knowledge-summary">{item.summary}</span>
                          <span className="ai__knowledge-action">
                            {item.action}
                            <ArrowRight size={12} aria-hidden="true" />
                          </span>
                        </span>
                        <ArrowUpRight className="ai__knowledge-arrow" size={14} aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </section>

              <section className="ai__sidebar-section" aria-labelledby="ai-featured-title">
                <div className="ai__sidebar-head">
                  <div>
                    <span className="ai__sidebar-eyebrow">Featured life</span>
                    <h2 className="ai__sidebar-title" id="ai-featured-title">精選生物</h2>
                  </div>
                  <Link to="/species" className="ai__sidebar-all">
                    全部物種
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </div>

                <div className="ai__featured-list">
                  {featuredSpecies.map((species) => {
                    const thumbnail = getSpeciesThumbnail(species.id);
                    return (
                      <Link
                        key={species.id}
                        to={`/species/${species.id}`}
                        className="ai__species-link"
                      >
                        <span className="ai__species-thumb" aria-hidden="true">
                          {thumbnail ? (
                            <img src={thumbnail} alt="" loading="lazy" decoding="async" />
                          ) : (
                            species.image
                          )}
                        </span>
                        <span className="ai__species-copy">
                          <strong>{species.name}</strong>
                          <small>{species.englishName} · {species.depth}</small>
                        </span>
                        <ArrowUpRight className="ai__species-arrow" size={14} aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </section>

              <section className="ai__sidebar-section" aria-labelledby="ai-explore-title">
                <div className="ai__sidebar-head">
                  <div>
                    <span className="ai__sidebar-eyebrow">Keep exploring</span>
                    <h2 className="ai__sidebar-title" id="ai-explore-title">探索入口</h2>
                  </div>
                </div>
                <div className="ai__explore-grid">
                  {EXPLORE_LINKS.map(({ to, label, caption, icon: Icon }) => (
                    <Link key={to} to={to} className="ai__explore-link">
                      <span className="ai__explore-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span className="ai__explore-copy">
                        <strong>{label}</strong>
                        <small>{caption}</small>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>

              <p className="ai__sidebar-note">
                <Info size={13} aria-hidden="true" />
                知識推薦為 OceanLens 策劃內容；AI 回覆可能出錯，請核對重要資訊。
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default AI;
