import { INITIAL_DONORS, INITIAL_USER } from '../data/mockData';

const STORAGE_KEYS = {
  donors: 'bdf_donors_v1',
  user: 'bdf_user_v1',
  theme: 'bdf_theme_v1',
  signedIn: 'bdf_signed_in_v1',
};

/**
 * Firebase-ready repository layer.
 * Replace each localStorage function with Firestore / Firebase Auth calls
 * when you connect your Firebase project.
 */

export function loadDonors() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.donors);
    if (!raw) return INITIAL_DONORS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DONORS;
  } catch {
    return INITIAL_DONORS;
  }
}

export function saveDonors(donors) {
  localStorage.setItem(STORAGE_KEYS.donors, JSON.stringify(donors));
}

export function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return INITIAL_USER;
    return { ...INITIAL_USER, ...JSON.parse(raw) };
  } catch {
    return INITIAL_USER;
  }
}

export function saveUser(user) {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

export function loadTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  return saved === 'light' || saved === 'dark' ? saved : 'dark';
}

export function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

export function loadSignedIn() {
  const saved = localStorage.getItem(STORAGE_KEYS.signedIn);
  return saved === null ? true : saved === 'true';
}

export function saveSignedIn(value) {
  localStorage.setItem(STORAGE_KEYS.signedIn, String(value));
}

export function formatPostedDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}
