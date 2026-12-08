import fs from 'fs';
import path from 'path';
import { getSessionFromRequest, getRolePermissions } from '@/lib/cms/auth';

const INQUIRIES_FILE = path.join(process.cwd(), 'data', 'inquiries.json');

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const perms = getRolePermissions(session.role);
  if (!perms.canViewInquiries) {
    return res.status(403).json({
      error: 'Citizen Inquiries are accessible to Reviewer and Super Admin accounts only.',
    });
  }
  try {
    const items = fs.existsSync(INQUIRIES_FILE)
      ? JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf-8'))
      : [];
    return res.status(200).json({ items: Array.isArray(items) ? items : [] });
  } catch {
    return res.status(200).json({ items: [] });
  }
}
