/**
 * GET /api/projects?status=ongoing|completed&centre=&year=&q=&page=1
 */
import { queryCollection } from '@/lib/cms/store';
import { recordVisit } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  recordVisit({ kind: 'api', path: '/api/projects' });
  const { status, centre, year, q, page, pageSize } = req.query;
  const result = queryCollection('projects', {
    status,
    centre,
    year,
    q,
    page,
    pageSize,
    workflowStatus: 'published',
  });

  return res.status(200).json(result);
}
