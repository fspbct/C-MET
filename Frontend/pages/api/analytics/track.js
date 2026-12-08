import { recordVisit } from '@/lib/cms/analytics';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { kind = 'page', path: rawPath } = req.body || {};
  if (!rawPath || typeof rawPath !== 'string' || !rawPath.startsWith('/')) {
    return res.status(400).json({ error: 'A valid leading-slash path is required.' });
  }

  const safeKind = kind === 'api' ? 'api' : 'page';
  recordVisit({ kind: safeKind, path: rawPath });

  return res.status(200).json({ ok: true });
}
