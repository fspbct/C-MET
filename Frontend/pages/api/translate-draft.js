/**
 * POST /api/translate-draft
 * Authenticated Admin helper that drafts an official Hindi translation using lib/ai/provider.js
 * so admins filling English forms can generate an editable Hindi draft with 1 click.
 */
import { getSessionFromRequest } from '@/lib/cms/auth';
import { chat } from '@/lib/ai/provider';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const { text } = req.body || {};
  if (!text || !String(text).trim()) {
    return res.status(400).json({ error: 'English source text is required.' });
  }

  try {
    const result = await chat({
      messages: [
        {
          role: 'system',
          content:
            'Translate the following official Indian Government R&D text into clear, formal Hindi (Devanagari). Return ONLY the translated Hindi string with no commentary.',
        },
        { role: 'user', content: String(text).slice(0, 1000) },
      ],
      stream: false,
    });
    const translated = (result?.content || '').trim();
    return res.status(200).json({ translated: translated || `[हिंदी ड्राफ्ट] ${text}` });
  } catch {
    return res.status(200).json({ translated: `[हिंदी ड्राफ्ट] ${text}` });
  }
}
