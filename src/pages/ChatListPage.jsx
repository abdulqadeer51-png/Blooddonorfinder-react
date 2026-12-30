import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  LogIn,
  MessageCircle,
  Search,
  Users,
} from 'lucide-react';
import ChatAvatar from '../components/chat/ChatAvatar';
import { formatChatTime, getOtherParticipant } from '../services/chatService';

export default function ChatListPage({
  chats,
  loading,
  error,
  currentUserId,
  isSignedIn,
  onBack,
  onOpenChat,
  onFindDonor,
  onSignIn,
}) {
  const [query, setQuery] = useState('');

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((chat) => {
      const other = getOtherParticipant(chat, currentUserId);
      return (
        other.name.toLowerCase().includes(q) ||
        (chat.lastMessage || '').toLowerCase().includes(q) ||
        (other.bloodGroup || '').toLowerCase().includes(q)
      );
    });
  }, [chats, query, currentUserId]);

  const totalUnread = useMemo(
    () =>
      chats.reduce((sum, chat) => sum + Number(chat.unreadCounts?.[currentUserId] || 0), 0),
    [chats, currentUserId]
  );

  if (!isSignedIn) {
    return (
      <div className="page-stack page-enter">
        <div className="page-header-row">
          <div className="page-header-left">
            <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Back">
              <ArrowLeft size={20} />
            </button>
            <h1 className="page-title">Messages</h1>
          </div>
        </div>

        <section className="glass-card empty-state-box" style={{ padding: '56px 24px' }}>
          <div className="gloss-icon-badge round" style={{ width: 64, height: 64, marginBottom: 6 }}>
            <MessageCircle size={30} />
          </div>
          <h2 className="empty-state-title">Sign In to Access Messages</h2>
          <p className="empty-state-sub">
            Private real-time chat between blood finders and donors is protected by Firebase Authentication.
          </p>
          <button type="button" className="btn-primary-gloss" onClick={onSignIn}>
            <LogIn size={18} />
            <span>Sign In with Firebase</span>
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack page-enter">
      {/* Header */}
      <div className="page-header-row">
        <div className="page-header-left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onBack}
            aria-label="Back to home"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">Messages</h1>
            <p className="section-subtitle">Private real-time conversations with donors</p>
          </div>
        </div>
        {totalUnread > 0 && (
          <span className="posts-count-pill">{totalUnread} Unread</span>
        )}
      </div>

      {/* Search Conversations */}
      <div className="glass-card" style={{ padding: 14 }}>
        <div className="input-group">
          <span className="input-icon">
            <Search size={18} />
          </span>
          <input
            type="text"
            className="styled-input"
            placeholder="Search by name, blood group, or message..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      {/* Conversation List */}
      {loading ? (
        <div className="chat-list-stack">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card chat-list-item skeleton" aria-hidden="true">
              <div className="skel-block" style={{ width: 52, height: 52, borderRadius: 16 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="skel-block" style={{ width: '40%', height: 14 }} />
                <div className="skel-block" style={{ width: '75%', height: 12 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filteredChats.length === 0 ? (
        <section className="glass-card empty-state-box" style={{ padding: '48px 24px' }}>
          <div className="gloss-icon-badge round" style={{ width: 62, height: 62, marginBottom: 4 }}>
            <MessageCircle size={28} />
          </div>
          <h2 className="empty-state-title">
            {query.trim() ? 'No Matching Conversations' : 'No Messages Yet'}
          </h2>
          <p className="empty-state-sub">
            {query.trim()
              ? 'Try searching with a different name or clear your search filter.'
              : 'Find a blood donor and tap "Chat Now" to start a private conversation.'}
          </p>
          {query.trim() ? (
            <button type="button" className="btn-outline-red" onClick={() => setQuery('')}>
              Clear Search
            </button>
          ) : (
            <button type="button" className="btn-primary-gloss" onClick={onFindDonor}>
              <Users size={18} />
              <span>Find Blood Donor</span>
            </button>
          )}
        </section>
      ) : (
        <section className="chat-list-stack" aria-label="Conversations">
          {filteredChats.map((chat) => {
            const other = getOtherParticipant(chat, currentUserId);
            const unread = Number(chat.unreadCounts?.[currentUserId] || 0);
            const sentByMe = chat.lastMessageSenderId === currentUserId;
            const preview = chat.lastMessage
              ? `${sentByMe ? 'You: ' : ''}${chat.lastMessage}`
              : 'No messages yet — say hello!';

            return (
              <button
                key={chat.id}
                type="button"
                className={`glass-card interactive chat-list-item ${unread > 0 ? 'has-unread' : ''}`}
                onClick={() => onOpenChat(chat)}
              >
                <div className="chat-list-avatar-wrap">
                  <ChatAvatar name={other.name} photoUrl={other.photoUrl} size={52} />
                  {unread > 0 && <span className="chat-unread-dot" aria-hidden="true" />}
                </div>

                <div className="chat-list-body">
                  <div className="chat-list-top">
                    <div className="chat-list-name-row">
                      <span className="chat-list-name">{other.name}</span>
                      {other.bloodGroup && (
                        <span className="chat-mini-blood">{other.bloodGroup}</span>
                      )}
                    </div>
                    <span className={`chat-list-time ${unread > 0 ? 'unread' : ''}`}>
                      {formatChatTime(chat.updatedAtMs)}
                    </span>
                  </div>

                  <div className="chat-list-bottom">
                    <p className={`chat-list-preview ${unread > 0 ? 'unread' : ''}`}>
                      {preview}
                    </p>
                    {unread > 0 && (
                      <span className="chat-unread-badge">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
}
