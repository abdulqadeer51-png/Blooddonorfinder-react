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
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { THEME_STORAGE_KEY } from '../constants/appConstants';
import {
  formatPostedDate,
  getDonationCooldown,
  toTimestampMs,
} from '../utils/dateUtils';
import { auth, db, googleProvider, storage } from './firebaseConfig';

// Exact Firestore collection names matching the Flutter Blood Donor Finder app
export const COLLECTIONS = {
  donors: 'donors',
  donorContacts: 'donorContacts',
  users: 'users',
};

/* ==================== THEME ==================== */

export function loadTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'dark';
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

/* ==================== NORMALIZERS ==================== */

/**
 * Normalizes Firestore `donors` documents using the exact Flutter schema:
 * { area, available, blood, city, createdAt, name, sharePhone, userId, photoUrl? }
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
    photoUrl: data.photoUrl || data.photoURL || data.avatar || data.imageUrl || '',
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
  // Best-effort sync of photoUrl onto the user's existing donor posts
  try {
    const q = query(collection(db, COLLECTIONS.donors), where('userId', '==', uid));
    const snap = await getDocs(q);
    await Promise.all(
      snap.docs.map((d) => updateDoc(doc(db, COLLECTIONS.donors, d.id), { photoUrl: url }))
    );
  } catch {
    // Older donor docs or strict update rules may skip photo sync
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

export async function fetchDonorPhone(donorId) {
  const snap = await getDoc(doc(db, COLLECTIONS.donorContacts, donorId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return data?.phone || null;
}

export async function createDonorListing(draft, uid) {
  const existingQuery = query(collection(db, COLLECTIONS.donors), where('userId', '==', uid));
  const existingSnap = await getDocs(existingQuery);
  const existingItems = existingSnap.docs.map((d) => normalizeDonor(d.id, d.data()));
  const cooldown = getDonationCooldown(existingItems, uid);

  if (!cooldown.canPost) {
    const err = new Error(
      `You can publish again on ${cooldown.nextEligibleDate} (${cooldown.remainingDays} days remaining). Blood donation is only allowed once every 6 months.`
    );
    err.code = 'donor/cooldown-active';
    throw err;
  }

  const donorPayload = {
    area: (draft.area || '').trim(),
    available: Boolean(draft.available),
    blood: draft.bloodGroup,
    city: (draft.city || '').trim(),
    createdAt: serverTimestamp(),
    name: (draft.fullName || '').trim(),
    photoUrl: (draft.photoUrl || '').trim(),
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
