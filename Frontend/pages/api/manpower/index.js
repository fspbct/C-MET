import { queryCollection } from '@/lib/cms/store';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  const { q, centre, page, pageSize } = req.query;
  return res
    .status(200)
    .json(queryCollection('staff', { q, centre, page, pageSize: pageSize || 150, workflowStatus: 'published' }));
}
