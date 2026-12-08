/**
 * GET /api/notices?type=tender|eoi|rfp|circular|job|internship|selected|deputation&status=&year=&centre=&q=&page=1
 * Public endpoint returning ONLY published (or archived if status=archived) items.
 */
import { queryCollection } from '@/lib/cms/store';
import { recordVisit } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  recordVisit({ kind: 'api', path: '/api/notices' });
  const { type, status, year, centre, q, page, pageSize } = req.query;
  const workflowStatus = status === 'archived' ? 'archived' : 'published';

  const result = queryCollection('notices', {
    type,
    status: status === 'archived' ? undefined : status,
    workflowStatus,
    year,
    centre,
    q,
    page,
    pageSize,
  });

  return res.status(200).json(result);
}
