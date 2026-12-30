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
  ChatListPage,
  ChatPage,
  DonatePage,
  FindDonorPage,
  HomePage,
  MyPostsPage,
  ProfilePage,
} from './pages';
import { createOrGetChat, subscribeToChatList } from './services/chatService';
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

function parseHashRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return { tab: 'home', chatId: '' };
  if (hash.startsWith('chat/')) {
    return { tab: 'chat', chatId: hash.slice('chat/'.length) };
  }
  const validTabs = new Set(['home', 'find', 'donate', 'chats', 'posts', 'profile']);
  return { tab: validTabs.has(hash) ? hash : 'home', chatId: '' };
}

export default function App() {
  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [activeChatId, setActiveChatId] = useState(initialRoute.chatId);
  const [pendingChat, setPendingChat] = useState(null);

  const [theme, setTheme] = useState(loadTheme);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(GUEST_USER);

  const [donors, setDonors] = useState([]);
  const [donorsLoading, setDonorsLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState('');

  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [chatsError, setChatsError] = useState('');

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

  // Keep browser Back/Forward & refresh hash routing synced
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActiveTab(next.tab);
      if (next.chatId) setActiveChatId(next.chatId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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
        setChats([]);
        setChatsLoading(false);
        setChatsError('');
        setPendingChat(null);
        setActiveChatId('');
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

  // Real-time Firestore chat list subscription for the authenticated user
  useEffect(() => {
    if (!firebaseUser?.uid) return () => {};
    let active = true;
    const unsubscribe = subscribeToChatList(
      firebaseUser.uid,
      (items) => {
        if (!active) return;
        setChats(items);
        setChatsLoading(false);
        setChatsError('');
      },
      (err) => {
        if (!active) return;
        setChatsLoading(false);
        setChatsError(getFirebaseErrorMessage(err));
      }
    );
    return () => {
      active = false;
      unsubscribe();
    };
  }, [firebaseUser?.uid]);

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

  const unreadChatCount = useMemo(
    () =>
      firebaseUser?.uid
        ? chats.reduce(
            (sum, chat) => sum + Number(chat.unreadCounts?.[firebaseUser.uid] || 0),
            0
          )
        : 0,
    [chats, firebaseUser]
  );

  const activeChat = useMemo(() => {
    if (!activeChatId) return null;
    return (
      chats.find((c) => c.id === activeChatId) ||
      (pendingChat?.id === activeChatId ? pendingChat : null)
    );
  }, [chats, activeChatId, pendingChat]);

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

  const navigateTo = (tab, chatId = '') => {
    if (tab === 'chats' && firebaseUser?.uid) {
      setChatsLoading(chats.length === 0);
    }
    setActiveTab(tab);
    if (tab === 'chat' && chatId) {
      setActiveChatId(chatId);
      window.location.hash = `chat/${chatId}`;
    } else {
      window.location.hash = tab;
    }
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChat = async (donor) => {
    if (!requireAuth()) return;
    if (!donor?.ownerId) {
      showToast('Cannot start chat — donor account ID is missing.');
      return;
    }
    if (donor.ownerId === firebaseUser.uid) {
      showToast('You cannot start a chat with yourself.');
      return;
    }

    try {
      const chat = await createOrGetChat({
        currentUser: user,
        otherUser: {
          uid: donor.ownerId,
          fullName: donor.fullName,
          photoUrl: donor.photoUrl || '',
          bloodGroup: donor.bloodGroup || '',
        },
      });
      setPendingChat(chat);
      navigateTo('chat', chat.id);
    } catch (err) {
      showToast(getFirebaseErrorMessage(err));
    }
  };

  const handleOpenChat = (chat) => {
    if (!requireAuth()) return;
    setPendingChat(chat);
    navigateTo('chat', chat.id);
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
      if (activeTab === 'chat' || activeTab === 'chats') {
        navigateTo('home');
      }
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
        unreadChatCount={unreadChatCount}
        unreadCount={unreadCount}
        onNavigate={navigateTo}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenAuth={() => setAuthModalOpen(true)}
        onToggleNotifications={() => setNotifOpen((v) => !v)}
      />

      <main className={`main-content ${activeTab === 'chat' ? 'chat-mode' : ''}`}>
        {firestoreError && activeTab !== 'chat' && (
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
            currentUserId={firebaseUser?.uid || ''}
            loading={donorsLoading}
            onNavigate={navigateTo}
            onSelectDonor={setSelectedDonor}
            onStartChat={handleStartChat}
          />
        )}
        {activeTab === 'find' && (
          <FindDonorPage
            theme={theme}
            donors={donors}
            currentUserId={firebaseUser?.uid || ''}
            userCity={user.city}
            onBack={() => navigateTo('home')}
            onSelectDonor={setSelectedDonor}
            onStartChat={handleStartChat}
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
        {activeTab === 'chats' && (
          <ChatListPage
            chats={chats}
            loading={chatsLoading}
            error={chatsError}
            currentUserId={firebaseUser?.uid || ''}
            isSignedIn={Boolean(firebaseUser)}
            onBack={() => navigateTo('home')}
            onOpenChat={handleOpenChat}
            onFindDonor={() => navigateTo('find')}
            onSignIn={() => setAuthModalOpen(true)}
          />
        )}
        {activeTab === 'chat' && (
          firebaseUser ? (
            <ChatPage
              chat={activeChat}
              currentUserId={firebaseUser.uid}
              onBack={() => navigateTo('chats')}
            />
          ) : (
            <ChatListPage
              chats={[]}
              loading={false}
              error=""
              currentUserId=""
              isSignedIn={false}
              onBack={() => navigateTo('home')}
              onOpenChat={handleOpenChat}
              onFindDonor={() => navigateTo('find')}
              onSignIn={() => setAuthModalOpen(true)}
            />
          )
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

      {activeTab !== 'chat' && <Footer onNavigate={navigateTo} />}
      <MobileBottomNav
        activeTab={activeTab}
        unreadChatCount={unreadChatCount}
        onNavigate={navigateTo}
      />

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
        onStartChat={handleStartChat}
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
