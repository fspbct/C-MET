/**
 * GET /api/auth/me
 * Returns current authenticated user session or { authenticated: false, user: null }.
 */
import { getSessionFromRequest } from '@/lib/cms/auth';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  const session = getSessionFromRequest(req);
  return res.status(200).json({
    authenticated: Boolean(session),
    user: session || null,
  });
}
