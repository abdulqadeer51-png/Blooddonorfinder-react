import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Uses environment variables when available, with the project's public Firebase Web config as fallback.
// Note: Firebase Web API keys are public client identifiers secured by Firebase Security Rules.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCYH-ntS81pNNvx8rsWLev2XTDMgU2PsmQ',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'blooddonorfinder-b01fc.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'blooddonorfinder-b01fc',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'blooddonorfinder-b01fc.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1013098129035',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:1013098129035:web:1a77c61cf26cf5c8cb968e',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-3G81HXSDBJ',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
