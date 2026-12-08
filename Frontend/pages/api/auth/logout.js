/**
 * POST /api/auth/logout
 */
import {
  getSessionFromRequest,
  revokeUserSession,
  clearSessionCookie,
} from '@/lib/cms/auth';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  const session = getSessionFromRequest(req);
  if (session?.jti) {
    revokeUserSession(session.id, session.jti);
  }
  clearSessionCookie(res, req);
  return res.status(200).json({ ok: true });
}
