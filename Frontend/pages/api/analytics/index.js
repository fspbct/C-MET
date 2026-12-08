import { getSessionFromRequest, getRolePermissions } from '@/lib/cms/auth';
import { getContentAnalytics, getUserAndTrafficAnalytics } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }

  const permissions = getRolePermissions(session.role);
  if (!permissions.canViewAnalytics) {
    return res.status(403).json({ error: 'Forbidden: Analytics access denied.' });
  }

  const {
    centre = 'all',
    uploadedBy = 'all',
    dateFrom = '',
    dateTo = '',
    workflowStatus = 'all',
  } = req.query;

  const content = getContentAnalytics({
    centre: String(centre),
    uploadedBy: String(uploadedBy),
    dateFrom: String(dateFrom),
    dateTo: String(dateTo),
    workflowStatus: String(workflowStatus),
  });

  const usersAndTraffic = getUserAndTrafficAnalytics();

  return res.status(200).json({
    content,
    usersAndTraffic,
    generatedAt: new Date().toISOString(),
  });
}
