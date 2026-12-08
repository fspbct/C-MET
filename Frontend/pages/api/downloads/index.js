import { queryCollection } from '@/lib/cms/store';
import { recordVisit } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  recordVisit({ kind: 'api', path: '/api/downloads' });
  const { q, centre, page, pageSize } = req.query;
  return res
    .status(200)
    .json(queryCollection('downloads', { q, centre, page, pageSize, workflowStatus: 'published' }));
}
