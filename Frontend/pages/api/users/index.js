/**
 * Super Admin User & Role Management API
 *   GET   /api/users -> list registered users (without secrets)
 *   PATCH /api/users -> update user role or active status
 * @file pages/api/users/index.js
 */

import {
  getSessionFromRequest,
  getRolePermissions,
  listPublicAdminUsers,
  updateAdminUserRecord,
} from '@/lib/cms/auth';

export default function handler(req, res) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const perms = getRolePermissions(session.role);
  if (!perms.canManageUsers) {
    return res.status(403).json({
      error: 'User & Role Management is restricted to Super Admin accounts.',
    });
  }

  if (req.method === 'GET') {
    return res.status(200).json({ items: listPublicAdminUsers() });
  }

  if (req.method === 'PATCH') {
    const { id, role, active } = req.body || {};
    if (!id) {
      return res.status(400).json({ error: 'User id is required.' });
    }
    if (String(id) === String(session.id) && (role && role !== 'super_admin' || active === false)) {
      return res.status(400).json({
        error: 'Super Admin cannot demote or deactivate their own active session.',
      });
    }
    try {
      const updated = updateAdminUserRecord({ id, role, active });
      return res.status(200).json({ user: updated });
    } catch (err) {
      const status = err.message === 'User not found.' ? 404 : 400;
      return res.status(status).json({ error: err.message });
    }
  }

  res.setHeader('Allow', ['GET', 'PATCH']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
