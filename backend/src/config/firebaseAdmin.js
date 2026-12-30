import admin from 'firebase-admin';

const projectId = process.env.FIREBASE_PROJECT_ID || 'blooddonorfinder-b01fc';
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;
const storageBucket =
  process.env.FIREBASE_STORAGE_BUCKET || 'blooddonorfinder-b01fc.firebasestorage.app';

let initialized = false;

export function initFirebaseAdmin() {
  if (initialized) return admin;

  if (clientEmail && rawPrivateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: rawPrivateKey.replace(/\\n/g, '\n'),
      }),
      storageBucket,
    });
    initialized = true;
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId,
      storageBucket,
    });
    initialized = true;
  } else {
    throw new Error(
      'Missing Firebase Admin credentials. Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in backend/.env (or GOOGLE_APPLICATION_CREDENTIALS).'
    );
  }

  return admin;
}

export function getDb() {
  return initFirebaseAdmin().firestore();
}

export function getAdminAuth() {
  return initFirebaseAdmin().auth();
}

export function getFieldValue() {
  return admin.firestore.FieldValue;
}
