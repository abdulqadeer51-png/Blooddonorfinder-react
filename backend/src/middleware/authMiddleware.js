import { getAdminAuth } from '../config/firebaseAdmin.js';

/**
 * Verifies Firebase Auth ID Token passed in `Authorization: Bearer <token>`.
 */
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }
    const token = header.slice('Bearer '.length).trim();
    const decoded = await getAdminAuth().verifyIdToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid or expired Firebase ID token.',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
}
