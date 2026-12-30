import { getDb, getFieldValue } from '../config/firebaseAdmin.js';
import { getDonationCooldown, toMillis } from '../utils/cooldown.js';

const VALID_BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);

const COLLECTIONS = {
  donors: 'donors',
  donorContacts: 'donorContacts',
};

function formatDonorDoc(doc) {
  const data = doc.data() || {};
  return {
    id: doc.id,
    area: data.area || '',
    available: Boolean(data.available),
    blood: data.blood || 'O+',
    city: data.city || '',
    createdAt: toMillis(data.createdAt) || null,
    name: data.name || 'Anonymous Donor',
    photoUrl: data.photoUrl || '',
    sharePhone: Boolean(data.sharePhone),
    userId: data.userId || '',
  };
}

export async function listDonors(req, res, next) {
  try {
    const db = getDb();
    const { blood, city, available } = req.query;

    const snapshot = await db.collection(COLLECTIONS.donors).get();
    let donors = snapshot.docs
      .map(formatDonorDoc)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    if (blood && VALID_BLOOD_GROUPS.has(String(blood))) {
      donors = donors.filter((d) => d.blood === String(blood));
    }
    if (city && String(city).trim()) {
      const q = String(city).trim().toLowerCase();
      donors = donors.filter(
        (d) => d.city.toLowerCase().includes(q) || d.area.toLowerCase().includes(q)
      );
    }
    if (available === 'true') {
      donors = donors.filter((d) => d.available);
    }

    res.json({ donors, count: donors.length });
  } catch (err) {
    next(err);
  }
}

export async function getDonorContact(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;

    const donorSnap = await db.collection(COLLECTIONS.donors).doc(id).get();
    if (!donorSnap.exists) {
      return res.status(404).json({ error: 'Donor listing not found.' });
    }

    const donor = donorSnap.data();
    const isOwner = donor.userId === req.user.uid;
    if (!donor.sharePhone && !isOwner) {
      return res.status(403).json({ error: 'This donor has kept their phone number private.' });
    }

    const contactSnap = await db.collection(COLLECTIONS.donorContacts).doc(id).get();
    if (!contactSnap.exists) {
      return res.json({ phone: null });
    }

    return res.json({ phone: contactSnap.data()?.phone || null });
  } catch (err) {
    next(err);
  }
}

export async function createDonor(req, res, next) {
  try {
    const db = getDb();
    const uid = req.user.uid;
    const { name, blood, city, area = '', phone = '', available = true, sharePhone = true, photoUrl = '' } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Donor full name is required.' });
    }
    if (!blood || !VALID_BLOOD_GROUPS.has(String(blood))) {
      return res.status(400).json({ error: 'A valid blood group is required.' });
    }
    if (!city || !String(city).trim()) {
      return res.status(400).json({ error: 'City is required.' });
    }

    // Server-side 6-month donation cooldown check
    const existingSnap = await db
      .collection(COLLECTIONS.donors)
      .where('userId', '==', uid)
      .get();
    const cooldown = getDonationCooldown(existingSnap.docs.map((d) => d.data()));
    if (!cooldown.canPost) {
      return res.status(429).json({
        error: `You can publish again after ${cooldown.nextEligibleDate.slice(0, 10)} (${cooldown.remainingDays} days remaining).`,
        cooldown,
      });
    }

    const donorRef = db.collection(COLLECTIONS.donors).doc();
    const batch = db.batch();

    // Matches the exact Flutter Firestore schema
    batch.set(donorRef, {
      area: String(area).trim(),
      available: Boolean(available),
      blood: String(blood),
      city: String(city).trim(),
      createdAt: getFieldValue().serverTimestamp(),
      name: String(name).trim(),
      photoUrl: String(photoUrl).trim(),
      sharePhone: Boolean(sharePhone),
      userId: uid,
    });

    if (phone && String(phone).trim()) {
      batch.set(db.collection(COLLECTIONS.donorContacts).doc(donorRef.id), {
        phone: String(phone).trim(),
        userId: uid,
      });
    }

    await batch.commit();

    return res.status(201).json({ id: donorRef.id, message: 'Donor listing published.' });
  } catch (err) {
    next(err);
  }
}

export async function toggleAvailability(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;
    const { available } = req.body || {};

    if (typeof available !== 'boolean') {
      return res.status(400).json({ error: 'Boolean `available` field is required.' });
    }

    const donorRef = db.collection(COLLECTIONS.donors).doc(id);
    const snap = await donorRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Donor listing not found.' });
    }
    if (snap.data().userId !== req.user.uid) {
      return res.status(403).json({ error: 'You can only update your own listing.' });
    }

    await donorRef.update({ available });
    return res.json({ id, available });
  } catch (err) {
    next(err);
  }
}

export async function removeDonor(req, res, next) {
  try {
    const db = getDb();
    const { id } = req.params;

    const donorRef = db.collection(COLLECTIONS.donors).doc(id);
    const snap = await donorRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Donor listing not found.' });
    }
    if (snap.data().userId !== req.user.uid) {
      return res.status(403).json({ error: 'You can only delete your own listing.' });
    }

    const batch = db.batch();
    batch.delete(donorRef);
    batch.delete(db.collection(COLLECTIONS.donorContacts).doc(id));
    await batch.commit();

    return res.json({ id, deleted: true });
  } catch (err) {
    next(err);
  }
}
