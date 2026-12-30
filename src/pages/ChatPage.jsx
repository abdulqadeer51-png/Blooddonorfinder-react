import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  MessageCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import ChatAvatar from '../components/chat/ChatAvatar';
import {
  formatMessageDateLabel,
  getOtherParticipant,
  markMessagesAsRead,
  MAX_MESSAGE_LENGTH,
  sendMessage,
  subscribeToMessages,
} from '../services/chatService';
import { getFirebaseErrorMessage } from '../services/firebaseErrors';

function formatBubbleTime(ms) {
  if (!ms) return 'Sending...';
  return new Date(ms).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function ChatPage({
  chat,
  currentUserId,
  onBack,
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const other = useMemo(
    () => (chat ? getOtherParticipant(chat, currentUserId) : null),
    [chat, currentUserId]
  );

  // Subscribe to real-time messages for this conversation
  useEffect(() => {
    if (!chat?.id) return () => {};
    let active = true;

    const unsubscribe = subscribeToMessages(
      chat.id,
      (items) => {
        if (!active) return;
        setMessages(items);
        setLoading(false);
        setError('');
      },
      (err) => {
        if (!active) return;
        setLoading(false);
        setError(getFirebaseErrorMessage(err));
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [chat?.id]);

  // Mark incoming messages as read whenever conversation is open and new messages arrive
  useEffect(() => {
    if (!chat?.id || !currentUserId) return;
    const hasUnreadIncoming = messages.some(
      (msg) => msg.senderId !== currentUserId && !msg.read
    );
    const hasUnreadCounter = Number(chat.unreadCounts?.[currentUserId] || 0) > 0;
    if (hasUnreadIncoming || hasUnreadCounter) {
      markMessagesAsRead(chat.id, currentUserId).catch(() => {
        // Non-blocking: UI still shows messages smoothly
      });
    }
  }, [chat?.id, chat?.unreadCounts, currentUserId, messages]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: loading ? 'auto' : 'smooth' });
  }, [messages.length, loading]);

  // Group messages with date separator headers
  const groupedItems = useMemo(() => {
    const out = [];
    let lastLabel = '';
    messages.forEach((msg) => {
      const label = formatMessageDateLabel(msg.createdAtMs);
      if (label !== lastLabel) {
        out.push({ type: 'date', id: `date-${label}-${msg.id}`, label });
        lastLabel = label;
      }
      out.push({ type: 'message', id: msg.id, msg });
    });
    return out;
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || sending || !chat?.id || !currentUserId) return;
    if (text.length > MAX_MESSAGE_LENGTH) {
      setSendError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setSending(true);
    setSendError('');
    try {
      await sendMessage({
        chatId: chat.id,
        senderId: currentUserId,
        recipientId: other?.uid || '',
        text,
      });
      setDraft('');
      inputRef.current?.focus();
    } catch (err) {
      setSendError(getFirebaseErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (!chat || !other) {
    return (
      <div className="page-stack page-enter">
        <section className="glass-card empty-state-box">
          <MessageCircle size={38} className="red-icon" />
          <h2 className="empty-state-title">Conversation Not Selected</h2>
          <p className="empty-state-sub">Choose a conversation from your chat list.</p>
          <button type="button" className="btn-primary-gloss" onClick={onBack}>
            Back to Messages
          </button>
        </section>
      </div>
    );
  }

  const remaining = MAX_MESSAGE_LENGTH - draft.length;

  return (
    <div className="chat-room-shell page-enter">
      {/* Chat Header */}
      <header className="glass-card chat-room-header">
        <div className="chat-room-header-left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onBack}
            aria-label="Back to messages"
          >
            <ArrowLeft size={19} />
          </button>
          <ChatAvatar name={other.name} photoUrl={other.photoUrl} size={44} />
          <div style={{ minWidth: 0 }}>
            <div className="chat-list-name-row">
              <h1 className="chat-room-title">{other.name}</h1>
              {other.bloodGroup && (
                <span className="chat-mini-blood">{other.bloodGroup}</span>
              )}
            </div>
            <div className="chat-room-status">
              <ShieldCheck size={13} color="#22C55E" />
              <span>Private encrypted Firestore chat</span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages Feed */}
      <div className="glass-card chat-messages-panel">
        <div className="chat-messages-scroll" role="log" aria-live="polite">
          {error && <div className="alert-banner error">{error}</div>}

          {loading ? (
            <div className="chat-center-state">
              <MessageCircle size={32} className="red-icon" />
              <p>Loading conversation...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="chat-center-state">
              <ChatAvatar name={other.name} photoUrl={other.photoUrl} size={62} />
              <h3>Start chatting with {other.name}</h3>
              <p>
                Ask politely about blood availability, hospital location, and timing.
              </p>
            </div>
          ) : (
            groupedItems.map((item) => {
              if (item.type === 'date') {
                return (
                  <div key={item.id} className="chat-date-pill">
                    <span>{item.label}</span>
                  </div>
                );
              }

              const msg = item.msg;
              const isMine = msg.senderId === currentUserId;

              return (
                <div
                  key={item.id}
                  className={`chat-bubble-row ${isMine ? 'mine' : 'theirs'}`}
                >
                  <div className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                    <p className="chat-bubble-text">{msg.text}</p>
                    <div className="chat-bubble-meta">
                      <span>{formatBubbleTime(msg.createdAtMs)}</span>
                      {isMine && (
                        <span
                          className={`chat-read-icon ${msg.read ? 'read' : ''}`}
                          title={msg.read ? 'Read' : 'Sent'}
                          aria-label={msg.read ? 'Read' : 'Sent'}
                        >
                          {msg.read ? <CheckCheck size={14} /> : <Check size={13} />}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Error notice above composer */}
        {sendError && (
          <div className="alert-banner error" style={{ margin: '0 14px 8px' }}>
            {sendError}
          </div>
        )}

        {/* Composer */}
        <form className="chat-composer" onSubmit={handleSend}>
          <div className="chat-input-wrap">
            <input
              ref={inputRef}
              type="text"
              className="chat-composer-input"
              placeholder={`Message ${other.name}...`}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (sendError) setSendError('');
              }}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={sending}
            />
            {draft.length > MAX_MESSAGE_LENGTH - 120 && (
              <span className={`chat-char-count ${remaining < 20 ? 'warn' : ''}`}>
                {remaining}
              </span>
            )}
          </div>
          <button
            type="submit"
            className="btn-primary-gloss chat-send-btn"
            disabled={sending || !draft.trim()}
            aria-label="Send message"
          >
            <Send size={18} />
            <span className="hide-on-mobile">{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
