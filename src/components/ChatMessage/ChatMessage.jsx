import { CircleAlert, User } from 'lucide-react';
import OceanAiMark from '../OceanAiMark/OceanAiMark';
import MessageContent from './MessageContent';
import './ChatMessage.css';

const getMessageTime = (timestamp) => {
  if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return {
    iso: date.toISOString(),
    label: date.toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
    full: date.toLocaleString('zh-TW'),
  };
};

const ChatMessage = ({
  message,
  isUser,
  isDemo = false,
  isGuardrail = false,
  isError = false,
  isStreaming = false,
  timestamp,
}) => {
  const classes = [
    'chat-message',
    `chat-message--${isUser ? 'user' : 'ai'}`,
    isGuardrail ? 'chat-message--guardrail' : '',
    isError ? 'chat-message--error' : '',
    isStreaming ? 'chat-message--streaming' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const time = getMessageTime(timestamp);

  return (
    <article className={classes} aria-busy={isStreaming || undefined}>
      <div className="chat-message__avatar" aria-hidden="true">
        {isUser ? <User size={17} /> : isError ? <CircleAlert size={19} /> : <OceanAiMark size={30} />}
      </div>
      <div className="chat-message__content">
        <div className="chat-message__meta">
          <span className="chat-message__sender">{isUser ? '你' : 'OceanLens AI'}</span>
          {isStreaming && (
            <span className="chat-message__streaming" aria-hidden="true">
              正在回覆…
            </span>
          )}
          {time && (
            <time className="chat-message__time" dateTime={time.iso} title={time.full}>
              {time.label}
            </time>
          )}
        </div>

        <div className="chat-message__bubble">
          {isUser ? (
            <div className="chat-message__text">{message}</div>
          ) : (
            <>
              <MessageContent text={message} />
              {isStreaming && <span className="chat-message__cursor" aria-hidden="true" />}
            </>
          )}
        </div>

        {(isDemo || isGuardrail || isError) && (
          <div className="chat-message__badges">
            {isError && (
              <span className="chat-message__badge chat-message__badge--error">
                回覆失敗
              </span>
            )}
            {isGuardrail && (
              <span className="chat-message__badge chat-message__badge--guardrail">
                海洋限定
              </span>
            )}
            {isDemo && (
              <span className="chat-message__badge chat-message__badge--demo">
                示範回覆
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ChatMessage;
