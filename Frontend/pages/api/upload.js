/**
 * POST /api/upload
 * Stores uploaded PDFs and images in public/uploads/<category>/ on local Node.js filesystem.
 * Requires authenticated Admin CMS session. Validates extension, size (max 10 MB), and filenames.
 * @file pages/api/upload.js
 */

import fs from 'fs';
import path from 'path';
import { getSessionFromRequest } from '@/lib/cms/auth';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '12mb',
    },
  },
};

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_CATEGORIES = new Set([
  'tenders',
  'jobs',
  'eoi',
  'rfp',
  'circulars',
  'publications',
  'projects',
  'products',
  'downloads',
  'gallery',
  'staff',
  'hero',
  'general',
]);

function hasValidImageSignature(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (ext === '.webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required to upload files.' });
  }

  const { fileName, base64Data, mimeType, category = 'general', imageOnly = false } = req.body || {};
  if (!fileName || !base64Data) {
    return res.status(400).json({ error: 'fileName and base64Data are required.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const safeCategory = ALLOWED_CATEGORIES.has(String(category)) ? String(category) : 'general';
  const enforceImageOnly = safeCategory === 'gallery' || Boolean(imageOnly);

  if (enforceImageOnly) {
    if (!IMAGE_EXTENSIONS.has(ext)) {
      return res.status(400).json({
        error: `Photo Gallery accepts images only (${ext || 'unknown'} rejected). Allowed: JPG, JPEG, PNG, WEBP.`,
      });
    }
  } else if (!ALLOWED_EXTENSIONS.has(ext)) {
    return res.status(400).json({
      error: `Unsupported file type (${ext}). Allowed: PDF, JPG, PNG, WEBP.`,
    });
  }

  const baseName = path
    .basename(String(fileName), ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  const finalFileName = `${baseName}-${Date.now()}${ext}`;

  // Strip optional data URI prefix
  const cleanBase64 = String(base64Data).replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  const maxBytes = enforceImageOnly ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    return res.status(400).json({
      error: enforceImageOnly
        ? 'Photo Gallery images must be between 1 byte and 5 MB.'
        : 'File must be between 1 byte and 10 MB.',
    });
  }

  if (enforceImageOnly && !hasValidImageSignature(buffer, ext)) {
    return res.status(400).json({
      error: 'Uploaded file header does not match a valid JPG, PNG, or WEBP image.',
    });
  }

  const targetDir = path.join(process.cwd(), 'public', 'uploads', safeCategory);
  fs.mkdirSync(targetDir, { recursive: true });

  const targetPath = path.join(targetDir, finalFileName);
  fs.writeFileSync(targetPath, buffer);

  const sizeKb = Math.max(1, Math.round(buffer.length / 1024));
  const publicUrl = `/uploads/${safeCategory}/${finalFileName}`;

  return res.status(201).json({
    file: {
      name: String(fileName),
      url: publicUrl,
      sizeKb,
      mimeType: mimeType || (ext === '.pdf' ? 'application/pdf' : 'image/jpeg'),
    },
  });
}
