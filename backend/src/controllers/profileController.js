import { getAdminAuth, getDb, getFieldValue } from '../config/firebaseAdmin.js';

const USERS_COLLECTION = 'users';

export async function getMyProfile(req, res, next) {
  try {
    const db = getDb();
    const uid = req.user.uid;
    const snap = await db.collection(USERS_COLLECTION).doc(uid).get();

    const authUser = await getAdminAuth().getUser(uid);
    const data = snap.exists ? snap.data() : {};

    return res.json({
      uid,
      fullName: data.fullName || data.name || authUser.displayName || '',
      email: data.email || authUser.email || '',
      phone: data.phone || '',
      city: data.city || '',
      photoUrl: data.photoUrl || authUser.photoURL || '',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const db = getDb();
    const uid = req.user.uid;
    const { fullName, email, phone = '', city = '', photoUrl = '' } = req.body || {};

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }

    const cleanName = String(fullName).trim();
    const payload = {
      uid,
      name: cleanName,
      fullName: cleanName,
      email: String(email || req.user.email || '').trim(),
      phone: String(phone).trim(),
      city: String(city).trim(),
      photoUrl: String(photoUrl).trim(),
      updatedAt: getFieldValue().serverTimestamp(),
    };

    await db.collection(USERS_COLLECTION).doc(uid).set(payload, { merge: true });
    await getAdminAuth().updateUser(uid, {
      displayName: cleanName,
      photoURL: payload.photoUrl || undefined,
    });

    return res.json({ message: 'Profile updated.', profile: payload });
  } catch (err) {
    next(err);
  }
}
