import { NAV_ITEMS } from '../../constants/appConstants';

export default function MobileBottomNav({ activeTab, unreadChatCount = 0, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id || (id === 'chats' && activeTab === 'chat');
        return (
          <button
            key={id}
            type="button"
            className={`bottom-nav-btn ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <span className="bottom-nav-icon-wrap">
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.9} />
              {id === 'chats' && unreadChatCount > 0 && (
                <span className="mobile-chat-badge">
                  {unreadChatCount > 99 ? '99+' : unreadChatCount}
                </span>
              )}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
