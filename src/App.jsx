import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  FileText,
  HandHeart,
  Home,
  LogIn,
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
  createDonorListing,
  deleteDonorListing,
  fetchUserProfile,
  getDonationCooldown,
  getFirebaseErrorMessage,
  loadTheme,
  normalizeUser,
  resetPassword,
  saveTheme,
  saveUserProfile,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  signUpWithEmail,
  subscribeToAuth,
  subscribeToDonors,
  updateDonorAvailability,
  uploadProfilePhoto,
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

const GUEST_USER = {
  uid: '',
  fullName: 'Guest User',
  email: 'Not signed in',
  phone: '',
  city: 'Peshawar',
  photoUrl: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [theme, setTheme] = useState(loadTheme);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(GUEST_USER);

  const [donors, setDonors] = useState([]);
  const [donorsLoading, setDonorsLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState('');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const [selectedDonor, setSelectedDonor] = useState(null);
  const [previewDraft, setPreviewDraft] = useState(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__bdfToastTimer);
    window.__bdfToastTimer = window.setTimeout(() => setToast(''), 3200);
  };

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        setUser(normalizeUser(fbUser));
        try {
          const profile = await fetchUserProfile(fbUser);
          setUser(profile);
        } catch {
          // Keep basic Auth profile if Firestore rules restrict users doc read
        }
      } else {
        setUser(GUEST_USER);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore donors subscription
  useEffect(() => {
    const unsubscribe = subscribeToDonors(
      (items) => {
        setDonors(items);
        setDonorsLoading(false);
        setFirestoreError('');
      },
      (err) => {
        setDonorsLoading(false);
        setFirestoreError(getFirebaseErrorMessage(err));
      }
    );
    return () => unsubscribe();
  }, [firebaseUser]);

  const myPosts = useMemo(
    () => (firebaseUser ? donors.filter((d) => d.ownerId === firebaseUser.uid) : []),
    [donors, firebaseUser]
  );

  const cooldown = useMemo(
    () => getDonationCooldown(donors, firebaseUser?.uid || ''),
    [donors, firebaseUser]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const requireAuth = () => {
    if (!firebaseUser) {
      setAuthModalOpen(true);
      showToast('Please sign in first.');
      return false;
    }
    return true;
  };

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishDonor = async (draft) => {
    if (!requireAuth()) return;
    if (!cooldown.canPost) {
      showToast(
        `Next post allowed on ${cooldown.nextEligibleDate} (${cooldown.remainingDays} days left).`
      );
      return;
    }
    try {
      await createDonorListing(
        { ...draft, photoUrl: draft.photoUrl || user.photoUrl || '' },
        firebaseUser.uid
      );
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          title: 'Donation Listing Published',
          message: `Your ${draft.bloodGroup} donor listing in ${draft.city} is now live in Firestore.`,
          time: 'Just now',
          unread: true,
        },
        ...prev,
      ]);
      showToast('Donor listing published to Firebase!');
      navigateTo('posts');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleDeletePost = async (id) => {
    if (!requireAuth()) return;
    try {
      await deleteDonorListing(id);
      showToast('Donation post removed.');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleTogglePostAvailability = async (id) => {
    if (!requireAuth()) return;
    const target = donors.find((item) => item.id === id);
    if (!target) return;
    try {
      await updateDonorAvailability(id, !target.available);
      showToast('Availability status updated.');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleSaveProfile = async (nextUser) => {
    if (!requireAuth()) return;
    try {
      await saveUserProfile(nextUser);
      setUser(nextUser);
      showToast('Profile saved to Firebase!');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleUploadPhoto = async (file) => {
    if (!requireAuth()) return;
    try {
      showToast('Uploading profile photo...');
      const url = await uploadProfilePhoto(firebaseUser.uid, file);
      setUser((prev) => ({ ...prev, photoUrl: url }));
      setDonors((prev) =>
        prev.map((d) => (d.ownerId === firebaseUser.uid ? { ...d, photoUrl: url } : d))
      );
      showToast('Profile photo updated on your profile & listings!');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleLogout = async () => {
    if (!firebaseUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await signOutUser();
      showToast('Signed out securely.');
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const wrapAuthAction = async (fn) => {
    try {
      const result = await fn();
      setAuthModalOpen(false);
      showToast('Signed in successfully!');
      return result;
    } catch (err) {
      const friendly = new Error(getFirebaseErrorMessage(err));
      friendly.friendlyMessage = getFirebaseErrorMessage(err);
      throw friendly;
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="app-shell">
      <div className="app-bg-glow" aria-hidden="true" />

      {/* Sticky Top Header */}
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
            {authReady && !firebaseUser && (
              <button
                type="button"
                className="btn-primary-gloss sm"
                onClick={() => setAuthModalOpen(true)}
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
            )}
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
        {firestoreError && (
          <div
            className="glass-card"
            style={{
              padding: '14px 18px',
              marginBottom: 18,
              borderColor: 'rgba(255,42,61,0.55)',
              background: 'var(--bg-danger-soft)',
              color: 'var(--text-red-soft)',
              fontSize: 13.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span>Firebase Notice: {firestoreError}</span>
            {!firebaseUser && (
              <button
                type="button"
                className="btn-primary-gloss sm"
                onClick={() => setAuthModalOpen(true)}
              >
                Sign In Now
              </button>
            )}
          </div>
        )}

        {activeTab === 'home' && (
          <HomePage
            theme={theme}
            donors={donors}
            loading={donorsLoading}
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
            cooldown={cooldown}
            onBack={() => navigateTo('home')}
            onPublish={handlePublishDonor}
            onPreview={setPreviewDraft}
            onGoMyPosts={() => navigateTo('posts')}
          />
        )}
        {activeTab === 'posts' && (
          <MyPostsPage
            theme={theme}
            posts={myPosts}
            cooldown={cooldown}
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
            isSignedIn={Boolean(firebaseUser)}
            onToggleTheme={(isDark) => setTheme(isDark ? 'dark' : 'light')}
            onBack={() => navigateTo('home')}
            onEditProfile={() => {
              if (requireAuth()) setEditProfileOpen(true);
            }}
            onUploadPhoto={handleUploadPhoto}
            onLogout={handleLogout}
            onSignInClick={() => setAuthModalOpen(true)}
            onGoDonate={() => navigateTo('donate')}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-brand">
            <BloodDropLogo size={24} showCross idSuffix="footer-brand" />
            <span>
              <strong>Blood Donor Finder</strong> — Every Drop Counts
            </span>
          </div>
          <div className="footer-links">
            <button type="button" onClick={() => navigateTo('home')}>Home</button>
            <button type="button" onClick={() => navigateTo('find')}>Find Donor</button>
            <button type="button" onClick={() => navigateTo('donate')}>Donate</button>
            <button type="button" onClick={() => navigateTo('posts')}>My Posts</button>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Bottom Navigation Bar */}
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
        currentUserId={firebaseUser?.uid || ''}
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
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onEmailSignIn={(email, password) =>
          wrapAuthAction(() => signInWithEmail(email, password))
        }
        onEmailSignUp={(data) => wrapAuthAction(() => signUpWithEmail(data))}
        onGoogleSignIn={() => wrapAuthAction(() => signInWithGoogle())}
        onResetPassword={(email) =>
          resetPassword(email).catch((err) => {
            const friendly = new Error(getFirebaseErrorMessage(err));
            friendly.friendlyMessage = getFirebaseErrorMessage(err);
            throw friendly;
          })
        }
      />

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
