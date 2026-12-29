import { useEffect, useMemo, useState } from 'react';
import { Toast } from './components/common';
import { Footer, MobileBottomNav, Navbar } from './components/layout';
import {
  AuthModal,
  DonorDetailModal,
  EditProfileModal,
  NotificationsDropdown,
  PreviewListingModal,
} from './components/modals';
import { GUEST_USER, INITIAL_NOTIFICATIONS } from './constants/appConstants';
import {
  DonatePage,
  FindDonorPage,
  HomePage,
  MyPostsPage,
  ProfilePage,
} from './pages';
import {
  createDonorListing,
  deleteDonorListing,
  fetchUserProfile,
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
import { getFirebaseErrorMessage } from './services/firebaseErrors';
import { getDonationCooldown } from './utils/dateUtils';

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

  // Subscribe to Firebase Auth state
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

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(window.__bdfToastTimer);
    window.__bdfToastTimer = window.setTimeout(() => setToast(''), 3200);
  };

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
      const msg = getFirebaseErrorMessage(err);
      const friendly = new Error(msg);
      friendly.friendlyMessage = msg;
      throw friendly;
    }
  };

  return (
    <div className="app-shell">
      <div className="app-bg-glow" aria-hidden="true" />

      <Navbar
        activeTab={activeTab}
        theme={theme}
        authReady={authReady}
        isSignedIn={Boolean(firebaseUser)}
        myPostsCount={myPosts.length}
        unreadCount={unreadCount}
        onNavigate={navigateTo}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenAuth={() => setAuthModalOpen(true)}
        onToggleNotifications={() => setNotifOpen((v) => !v)}
      />

      <main className="main-content">
        {firestoreError && (
          <div className="firestore-alert-bar">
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

      <Footer onNavigate={navigateTo} />
      <MobileBottomNav activeTab={activeTab} onNavigate={navigateTo} />

      <NotificationsDropdown
        open={notifOpen}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
        }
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
            const msg = getFirebaseErrorMessage(err);
            const friendly = new Error(msg);
            friendly.friendlyMessage = msg;
            throw friendly;
          })
        }
      />

      <Toast message={toast} />
    </div>
  );
}
