/**
 * GET /api/uploads/[...slug]
 * Dynamically serves runtime-uploaded PDFs and images from public/uploads/
 * across all pages, categories, and locales in both `next dev` and `next start`.
 * @file pages/api/uploads/[...slug].js
 */

import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MIME_MAP = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', ['GET', 'HEAD']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rawParts = req.query.slug || req.query.path;
  const parts = (Array.isArray(rawParts) ? rawParts : [rawParts].filter(Boolean)).map((seg) => {
    try {
      return decodeURIComponent(String(seg));
    } catch {
      return String(seg);
    }
  });

  if (parts.length === 0) {
    return res.status(404).json({ error: 'File not found' });
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const targetPath = path.resolve(uploadsRoot, ...parts);

  // Prevent directory traversal outside public/uploads
  if (targetPath !== uploadsRoot && !targetPath.startsWith(`${uploadsRoot}${path.sep}`)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    return res.status(404).json({ error: 'Uploaded file not found' });
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const fileName = path.basename(targetPath);

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `inline; filename="${fileName.replace(/"/g, '')}"`);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

  if (req.method === 'HEAD') {
    return res.status(200).end();
  }

  const fileBuffer = fs.readFileSync(targetPath);
  return res.status(200).send(fileBuffer);
}
