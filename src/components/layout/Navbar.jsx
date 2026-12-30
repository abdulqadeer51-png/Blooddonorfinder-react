import { Bell, LogIn, Moon, Sun } from 'lucide-react';
import { NAV_ITEMS } from '../../constants/appConstants';
import { BloodDropLogo } from '../common';

export default function Navbar({
  activeTab,
  theme,
  authReady,
  isSignedIn,
  myPostsCount,
  unreadChatCount = 0,
  unreadCount,
  onNavigate,
  onToggleTheme,
  onOpenAuth,
  onToggleNotifications,
}) {
  return (
    <header className="top-header">
      <div className="top-header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('home')}
        >
          <span className="brand-drop-wrap">
            <BloodDropLogo size={40} showCross idSuffix="brand" />
          </span>
          <span className="brand-title">
            <span className="brand-title-top">Blood Donor</span>
            <span className="brand-title-bottom">Finder</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id || (id === 'chats' && activeTab === 'chat');
            return (
              <button
                key={id}
                type="button"
                className={`desktop-nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(id)}
              >
                <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                <span>{label}</span>
                {id === 'posts' && myPostsCount > 0 && (
                  <span className="nav-count-badge">{myPostsCount}</span>
                )}
                {id === 'chats' && unreadChatCount > 0 && (
                  <span className="nav-count-badge unread-chat">
                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          {authReady && !isSignedIn && (
            <button
              type="button"
              className="btn-primary-gloss sm"
              onClick={onOpenAuth}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
          )}
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onToggleNotifications}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>
        </div>
      </div>
    </header>
  );
}
