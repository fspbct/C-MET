/**
 * GET /api/publications?kind=publication|patent|annual_report&year=&centre=&q=&page=1
 */
import { queryCollection } from '@/lib/cms/store';
import { recordVisit } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  recordVisit({ kind: 'api', path: '/api/publications' });
  const { kind, year, centre, q, page, pageSize } = req.query;
  const result = queryCollection('publications', {
    kind,
    year,
    centre,
    q,
    page,
    pageSize,
    workflowStatus: 'published',
  });

  return res.status(200).json(result);
}
