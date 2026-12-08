/**
 * Active Sessions Management API (available to every authenticated user)
 *   GET    /api/auth/sessions           -> list all active sessions for current user
 *   DELETE /api/auth/sessions?jti=...   -> log out a specific session
 *   DELETE /api/auth/sessions?all=true  -> log out all sessions at once
 * @file pages/api/auth/sessions.js
 */

import {
  getSessionFromRequest,
  listUserSessions,
  revokeUserSession,
  revokeAllUserSessions,
  clearSessionCookie,
} from '@/lib/cms/auth';

export default function handler(req, res) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  if (req.method === 'GET') {
    const sessions = listUserSessions(session.id);
    return res.status(200).json({
      currentJti: session.jti || null,
      sessions,
    });
  }

  if (req.method === 'DELETE') {
    const all = req.query.all === 'true' || req.body?.all === true;
    const jti = req.query.jti || req.body?.jti;

    if (all) {
      const removed = revokeAllUserSessions(session.id);
      clearSessionCookie(res, req);
      return res.status(200).json({ ok: true, revokedAll: true, revokedCurrent: true, removed });
    }

    if (!jti) {
      return res.status(400).json({ error: 'Session jti or all=true is required.' });
    }

    const revoked = revokeUserSession(session.id, jti);
    if (!revoked) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const revokedCurrent = String(jti) === String(session.jti);
    if (revokedCurrent) {
      clearSessionCookie(res, req);
    }

    return res.status(200).json({ ok: true, jti, revokedCurrent });
  }

  res.setHeader('Allow', ['GET', 'DELETE']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
