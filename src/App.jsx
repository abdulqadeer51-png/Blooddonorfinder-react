import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  FileText,
  HandHeart,
  Home,
  Moon,
  Search,
  Sun,
  User,
} from 'lucide-react';
import { BloodDropLogo } from './components/Artwork';
import {
  AuthModal,
  DonorDetailModal,
  EditProfileModal,
  NotificationsDropdown,
  PreviewListingModal,
} from './components/Modals';
import { INITIAL_NOTIFICATIONS } from './data/mockData';
import {
  loadDonors,
  loadSignedIn,
  loadTheme,
  loadUser,
  saveDonors,
  saveSignedIn,
  saveTheme,
  saveUser,
} from './services/donorService';
import HomePage from './pages/HomePage';
import FindDonorPage from './pages/FindDonorPage';
import DonatePage from './pages/DonatePage';
import MyPostsPage from './pages/MyPostsPage';
import ProfilePage from './pages/ProfilePage';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'find', label: 'Find Donor', icon: Search },
  { id: 'donate', label: 'Donate', icon: HandHeart },
  { id: 'posts', label: 'My Posts', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useState(loadTheme);
  const [user, setUser] = useState(loadUser);
  const [donors, setDonors] = useState(loadDonors);
  const [signedIn, setSignedIn] = useState(loadSignedIn);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const [selectedDonor, setSelectedDonor] = useState(null);
  const [previewDraft, setPreviewDraft] = useState(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveDonors(donors);
  }, [donors]);

  useEffect(() => {
    saveUser(user);
  }, [user]);

  useEffect(() => {
    saveSignedIn(signedIn);
  }, [signedIn]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__bdfToastTimer);
    window.__bdfToastTimer = window.setTimeout(() => setToast(''), 2800);
  };

  const myPosts = useMemo(
    () => donors.filter((d) => d.ownerId === user.uid),
    [donors, user.uid]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishDonor = (draft) => {
    const newPost = {
      ...draft,
      id: `donor-${Date.now()}`,
      ownerId: user.uid,
    };
    setDonors((prev) => [newPost, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: 'Donation Listing Published',
        message: `Your ${newPost.bloodGroup} donor listing in ${newPost.city} is now live.`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);
    showToast('Donor listing published!');
    navigateTo('posts');
  };

  const handleDeletePost = (id) => {
    setDonors((prev) => prev.filter((item) => item.id !== id));
    showToast('Donation post removed.');
  };

  const handleTogglePostAvailability = (id) => {
    setDonors((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
    showToast('Availability status updated.');
  };

  const handleSaveProfile = (nextUser) => {
    setUser(nextUser);
    showToast('Profile updated successfully!');
  };

  const handleUploadPhoto = (dataUrl) => {
    setUser((prev) => ({ ...prev, photoUrl: dataUrl }));
    showToast('Profile photo updated!');
  };

  const handleLogout = () => {
    setSignedIn(false);
    showToast('Signed out securely.');
  };

  const handleSignIn = ({ fullName, email }) => {
    setUser((prev) => ({
      ...prev,
      fullName: fullName || prev.fullName,
      email: email || prev.email,
    }));
    setSignedIn(true);
    showToast('Welcome back!');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="app-shell">
      <div className="app-bg-glow" aria-hidden="true" />

      {/* Sticky Top Header (Desktop Nav + Mobile Brand Bar) */}
      <header className="top-header">
        <div className="top-header-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => navigateTo('home')}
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
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`desktop-nav-btn ${activeTab === id ? 'active' : ''}`}
                onClick={() => navigateTo(id)}
              >
                <Icon size={17} strokeWidth={activeTab === id ? 2.5 : 2} />
                <span>{label}</span>
                {id === 'posts' && myPosts.length > 0 && (
                  <span className="nav-count-badge">{myPosts.length}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'home' && (
          <HomePage
            theme={theme}
            donors={donors}
            onNavigate={navigateTo}
            onSelectDonor={setSelectedDonor}
          />
        )}
        {activeTab === 'find' && (
          <FindDonorPage
            theme={theme}
            donors={donors}
            userCity={user.city}
            onBack={() => navigateTo('home')}
            onSelectDonor={setSelectedDonor}
          />
        )}
        {activeTab === 'donate' && (
          <DonatePage
            theme={theme}
            user={user}
            onBack={() => navigateTo('home')}
            onPublish={handlePublishDonor}
            onPreview={setPreviewDraft}
          />
        )}
        {activeTab === 'posts' && (
          <MyPostsPage
            theme={theme}
            posts={myPosts}
            onBack={() => navigateTo('home')}
            onDeletePost={handleDeletePost}
            onToggleAvailability={handleTogglePostAvailability}
            onCreateNew={() => navigateTo('donate')}
          />
        )}
        {activeTab === 'profile' && (
          <ProfilePage
            theme={theme}
            user={user}
            onToggleTheme={(isDark) => setTheme(isDark ? 'dark' : 'light')}
            onBack={() => navigateTo('home')}
            onEditProfile={() => setEditProfileOpen(true)}
            onUploadPhoto={handleUploadPhoto}
            onLogout={handleLogout}
            onGoDonate={() => navigateTo('donate')}
          />
        )}
      </main>

      <footer className="site-footer">
        Blood Donor Finder &bull; Every Drop Counts &bull; Ready to connect with Firebase
      </footer>

      {/* Mobile Floating Bottom Navigation Bar matching Flutter UI */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`bottom-nav-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => navigateTo(id)}
          >
            <Icon size={21} strokeWidth={activeTab === id ? 2.5 : 1.9} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Modals & Dropdowns */}
      <NotificationsDropdown
        open={notifOpen}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onClose={() => setNotifOpen(false)}
      />
      <DonorDetailModal
        donor={selectedDonor}
        onClose={() => setSelectedDonor(null)}
      />
      <PreviewListingModal
        draft={previewDraft}
        onClose={() => setPreviewDraft(null)}
        onConfirmPublish={handlePublishDonor}
      />
      <EditProfileModal
        open={editProfileOpen}
        user={user}
        onClose={() => setEditProfileOpen(false)}
        onSave={handleSaveProfile}
      />
      <AuthModal open={!signedIn} onSignIn={handleSignIn} />

      {/* Toast */}
      {toast && (
        <div className="toast-container" role="status" aria-live="polite">
          <div className="toast-pill">
            <CheckCircle2 size={18} color="#22C55E" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
