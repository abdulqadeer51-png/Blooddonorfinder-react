import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, googleProvider, storage } from './firebaseConfig';

// Exact Firestore collection names matching the Flutter Blood Donor Finder app
export const COLLECTIONS = {
  donors: 'donors',
  donorContacts: 'donorContacts',
  users: 'users',
};

const THEME_STORAGE_KEY = 'bdf_theme_v1';

export function loadTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'dark';
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function formatPostedDate(value) {
  if (!value) {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value?.toDate === 'function') {
    return value.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value === 'number') {
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed) && value.includes('T')) {
      return new Date(parsed).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
    }
    return value;
  }
  return '';
}

function toTimestampMs(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

/**
 * Normalizes Firestore `donors` documents using the exact Flutter schema:
 * { area, available, blood, city, createdAt, name, sharePhone, userId }
 */
export function normalizeDonor(id, data = {}) {
  return {
    id,
    ownerId: data.userId || data.ownerId || data.uid || '',
    fullName: data.name || data.fullName || data.donorName || 'Anonymous Donor',
    bloodGroup: data.blood || data.bloodGroup || data.bloodType || 'O+',
    city: data.city || '',
    area: data.area || '',
    phone: data.phone || '',
    sharePhone: Boolean(data.sharePhone),
    available:
      typeof data.available === 'boolean'
        ? data.available
        : typeof data.isAvailable === 'boolean'
          ? data.isAvailable
          : true,
    verified: true,
    postedAt: formatPostedDate(data.createdAt || data.postedAt),
    sortTime: toTimestampMs(data.createdAt) || toTimestampMs(data.postedAt),
  };
}

export function normalizeUser(firebaseUser, docData = {}) {
  return {
    uid: firebaseUser.uid,
    fullName:
      docData.fullName ||
      docData.name ||
      firebaseUser.displayName ||
      (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Donor'),
    email: docData.email || firebaseUser.email || '',
    phone: docData.phone || docData.mobile || '',
    city: docData.city || '',
    photoUrl: docData.photoUrl || docData.photoURL || firebaseUser.photoURL || '',
  };
}

/* ==================== AUTH ==================== */

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signUpWithEmail({ fullName, email, password }) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const name = fullName.trim();
  if (name) {
    await updateProfile(cred.user, { displayName: name });
  }
  try {
    await setDoc(
      doc(db, COLLECTIONS.users, cred.user.uid),
      {
        uid: cred.user.uid,
        name: name || email.split('@')[0],
        email: email.trim(),
        phone: '',
        city: '',
        photoUrl: '',
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch {
    // Allow sign-up even if Firestore rules don't define a `users` collection
  }
  return cred.user;
}

export async function signInWithGoogle() {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, googleProvider);
  try {
    const userRef = doc(db, COLLECTIONS.users, cred.user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(
        userRef,
        {
          uid: cred.user.uid,
          name: cred.user.displayName || 'User',
          email: cred.user.email || '',
          phone: cred.user.phoneNumber || '',
          city: '',
          photoUrl: cred.user.photoURL || '',
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch {
    // Ignore if `users` collection rules are restricted
  }
  return cred.user;
}

export function resetPassword(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export function signOutUser() {
  return signOut(auth);
}

/* ==================== USER PROFILE ==================== */

export async function fetchUserProfile(firebaseUser) {
  const userRef = doc(db, COLLECTIONS.users, firebaseUser.uid);
  const snap = await getDoc(userRef);
  return normalizeUser(firebaseUser, snap.exists() ? snap.data() : {});
}

export async function saveUserProfile(user) {
  const userRef = doc(db, COLLECTIONS.users, user.uid);
  await setDoc(
    userRef,
    {
      uid: user.uid,
      name: user.fullName,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || '',
      city: user.city || '',
      photoUrl: user.photoUrl || '',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  if (auth.currentUser && auth.currentUser.displayName !== user.fullName) {
    await updateProfile(auth.currentUser, { displayName: user.fullName });
  }
}

export async function uploadProfilePhoto(uid, file) {
  const fileRef = ref(storage, `avatars/${uid}/${Date.now()}_${file.name}`);
  await uploadBytes(fileRef, file);
  const url = await getDownloadURL(fileRef);
  try {
    await setDoc(
      doc(db, COLLECTIONS.users, uid),
      { photoUrl: url, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch {
    // Profile photo URL is still updated on Firebase Auth below
  }
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: url });
  }
  return url;
}

/* ==================== DONORS & DONOR CONTACTS ==================== */

export function subscribeToDonors(onData, onError) {
  const colRef = collection(db, COLLECTIONS.donors);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => normalizeDonor(d.id, d.data()))
        .sort((a, b) => b.sortTime - a.sortTime);
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Fetches private contact phone from `donorContacts/{donorId}` (matching Flutter schema).
 */
export async function fetchDonorPhone(donorId) {
  const snap = await getDoc(doc(db, COLLECTIONS.donorContacts, donorId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return data?.phone || null;
}

/**
 * Writes exact Flutter schema:
 * - `donors/{id}`: { area, available, blood, city, createdAt, name, sharePhone, userId }
 * - `donorContacts/{id}`: { phone, userId }
 */
export async function createDonorListing(draft, uid) {
  const donorPayload = {
    area: (draft.area || '').trim(),
    available: Boolean(draft.available),
    blood: draft.bloodGroup,
    city: (draft.city || '').trim(),
    createdAt: serverTimestamp(),
    name: (draft.fullName || '').trim(),
    sharePhone: Boolean(draft.sharePhone),
    userId: uid,
  };

  const donorRef = await addDoc(collection(db, COLLECTIONS.donors), donorPayload);

  if (draft.phone && draft.phone.trim()) {
    await setDoc(doc(db, COLLECTIONS.donorContacts, donorRef.id), {
      phone: draft.phone.trim(),
      userId: uid,
    });
  }

  return donorRef.id;
}

export async function updateDonorAvailability(id, available) {
  await updateDoc(doc(db, COLLECTIONS.donors, id), {
    available: Boolean(available),
  });
}

export async function deleteDonorListing(id) {
  await deleteDoc(doc(db, COLLECTIONS.donors, id));
  try {
    await deleteDoc(doc(db, COLLECTIONS.donorContacts, id));
  } catch {
    // Some older donor documents may not have a matching donorContacts document
  }
}

export function getFirebaseErrorMessage(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Console.';
    case 'permission-denied':
      return 'Firestore permission denied. Check your Security Rules or sign in first.';
    default:
      return error?.message || 'Something went wrong. Please try again.';
  }
}
