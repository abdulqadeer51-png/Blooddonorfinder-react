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

// Update these names if your Flutter app uses different Firestore collection names.
export const COLLECTIONS = {
  donors: 'donors',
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
 * Normalizes Firestore documents so records created by Flutter or React map cleanly.
 */
export function normalizeDonor(id, data = {}) {
  return {
    id,
    ownerId: data.ownerId || data.userId || data.uid || data.createdBy || '',
    fullName: data.fullName || data.name || data.donorName || 'Anonymous Donor',
    bloodGroup: data.bloodGroup || data.bloodType || data.blood_group || 'O+',
    city: data.city || data.location || 'Peshawar',
    area: data.area || data.locality || data.address || '',
    phone: data.phone || data.mobile || data.mobileNumber || data.phoneNumber || '',
    available:
      typeof data.available === 'boolean'
        ? data.available
        : typeof data.isAvailable === 'boolean'
          ? data.isAvailable
          : typeof data.is_available === 'boolean'
            ? data.is_available
            : true,
    verified: typeof data.verified === 'boolean' ? data.verified : true,
    postedAt: formatPostedDate(data.postedAt || data.createdAt),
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
    phone: docData.phone || docData.mobile || docData.mobileNumber || '',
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
  await setDoc(
    doc(db, COLLECTIONS.users, cred.user.uid),
    {
      uid: cred.user.uid,
      fullName: name || email.split('@')[0],
      name: name || email.split('@')[0],
      email: email.trim(),
      phone: '',
      city: '',
      photoUrl: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return cred.user;
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  const userRef = doc(db, COLLECTIONS.users, cred.user.uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) {
    await setDoc(
      userRef,
      {
        uid: cred.user.uid,
        fullName: cred.user.displayName || 'User',
        name: cred.user.displayName || 'User',
        email: cred.user.email || '',
        phone: cred.user.phoneNumber || '',
        city: '',
        photoUrl: cred.user.photoURL || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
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
      fullName: user.fullName,
      name: user.fullName,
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
  await setDoc(
    doc(db, COLLECTIONS.users, uid),
    { photoUrl: url, photoURL: url, updatedAt: serverTimestamp() },
    { merge: true }
  );
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: url });
  }
  return url;
}

/* ==================== DONORS / POSTS ==================== */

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

export async function createDonorListing(draft, uid) {
  const payload = {
    fullName: draft.fullName,
    name: draft.fullName,
    bloodGroup: draft.bloodGroup,
    city: draft.city,
    area: draft.area || '',
    phone: draft.phone,
    available: Boolean(draft.available),
    isAvailable: Boolean(draft.available),
    verified: true,
    ownerId: uid,
    userId: uid,
    postedAt: formatPostedDate(new Date()),
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, COLLECTIONS.donors), payload);
  return docRef.id;
}

export async function updateDonorAvailability(id, available) {
  await updateDoc(doc(db, COLLECTIONS.donors, id), {
    available,
    isAvailable: available,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDonorListing(id) {
  await deleteDoc(doc(db, COLLECTIONS.donors, id));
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
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Console.';
    case 'permission-denied':
      return 'Firestore permission denied. Check your Security Rules or sign in first.';
    default:
      return error?.message || 'Something went wrong. Please try again.';
  }
}
