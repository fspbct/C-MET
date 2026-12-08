/**
 * Photo Gallery API Route
 *   GET    /api/gallery?event=&centre=&uploadedBy=&dateFrom=&dateTo=&visibility=&scope=public|manage&q=
 *   POST   /api/gallery (admin, reviewer, super_admin)
 *   PATCH  /api/gallery (owner or super_admin on public items)
 *   DELETE /api/gallery?id=... (owner or super_admin on public items)
 * @file pages/api/gallery/index.js
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getSessionFromRequest, getRolePermissions } from '@/lib/cms/auth';
import { readGalleryItems, writeGalleryItems, queryGalleryItems } from '@/lib/cms/gallery';
import { recordVisit } from '@/lib/cms/analytics';
import { validateGalleryPhotoInput, sanitizeText } from '@/lib/validation';

export default function handler(req, res) {
  recordVisit({ kind: 'api', path: '/api/gallery' });

  if (req.method === 'GET') {
    const {
      scope = 'public',
      event = 'all',
      centre = 'all',
      uploadedBy = 'all',
      visibility = 'all',
      dateFrom = '',
      dateTo = '',
      q = '',
      locale = 'en',
    } = req.query;

    const session = getSessionFromRequest(req);
    if (scope === 'manage' && !session) {
      return res.status(401).json({ error: 'Authentication required for gallery management.' });
    }

    const result = queryGalleryItems({
      scope: scope === 'manage' ? 'manage' : 'public',
      viewer: session,
      event: String(event),
      centre: String(centre),
      uploadedBy: String(uploadedBy),
      visibility: String(visibility),
      dateFrom: String(dateFrom),
      dateTo: String(dateTo),
      q: String(q),
      locale: String(locale),
    });

    return res.status(200).json(result);
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const perms = getRolePermissions(session.role);
  if (!perms.canManageGallery) {
    return res.status(403).json({ error: 'You do not have permission to manage Photo Gallery items.' });
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    const validation = validateGalleryPhotoInput(body, { isPatch: false });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
    }

    const titleEn = sanitizeText(
      typeof body.title === 'object' ? body.title.en : body.title || body.titleEn,
      { maxLength: 200 }
    );
    const titleHi = sanitizeText(
      typeof body.title === 'object' ? body.title.hi : body.titleHi || titleEn,
      { maxLength: 260 }
    );
    const captionEn = sanitizeText(
      typeof body.caption === 'object' ? body.caption.en : body.caption || body.captionEn || '',
      { maxLength: 1000, multiline: true }
    );
    const captionHi = sanitizeText(
      typeof body.caption === 'object' ? body.caption.hi : body.captionHi || captionEn,
      { maxLength: 1000, multiline: true }
    );

    const nowIso = new Date().toISOString();
    const newItem = {
      id: `gal-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      title: { en: titleEn, hi: titleHi || titleEn },
      caption: { en: captionEn, hi: captionHi || captionEn },
      event: sanitizeText(body.event, { maxLength: 150 }),
      eventDate: String(body.eventDate).trim().slice(0, 10),
      centre: sanitizeText(body.centre || 'Pune', { maxLength: 60 }),
      visibility: body.visibility === 'private' ? 'private' : 'public',
      imageUrl: String(body.imageUrl).trim(),
      sizeKb: Number(body.sizeKb) || undefined,
      uploadedBy: session.username,
      uploadedByName: session.name,
      uploadedByRole: session.role,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const items = readGalleryItems();
    items.unshift(newItem);
    writeGalleryItems(items);

    return res.status(201).json({ item: newItem });
  }

  if (req.method === 'PATCH') {
    const body = req.body || {};
    if (!body.id) {
      return res.status(400).json({ error: 'Photo id is required.' });
    }

    const items = readGalleryItems();
    const idx = items.findIndex((x) => String(x.id) === String(body.id));
    if (idx === -1) {
      return res.status(404).json({ error: 'Photo not found.' });
    }

    const existing = items[idx];
    const isOwner = String(existing.uploadedBy || '').toLowerCase() === String(session.username).toLowerCase();
    if (!isOwner && !(session.role === 'super_admin' && existing.visibility !== 'private')) {
      return res.status(403).json({
        error: 'Private photos and other contributors’ uploads can only be edited by their owner.',
      });
    }

    const validation = validateGalleryPhotoInput(body, { isPatch: true });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message, fieldErrors: validation.errors });
    }

    const next = { ...existing, updatedAt: new Date().toISOString() };
    if (body.title !== undefined || body.titleEn !== undefined) {
      const en = sanitizeText(typeof body.title === 'object' ? body.title.en : body.title || body.titleEn, {
        maxLength: 200,
      });
      const hi = sanitizeText(
        typeof body.title === 'object' ? body.title.hi : body.titleHi || existing.title?.hi || en,
        { maxLength: 260 }
      );
      next.title = { en, hi: hi || en };
    }
    if (body.caption !== undefined || body.captionEn !== undefined) {
      const en = sanitizeText(
        typeof body.caption === 'object' ? body.caption.en : body.caption || body.captionEn || '',
        { maxLength: 1000, multiline: true }
      );
      const hi = sanitizeText(
        typeof body.caption === 'object' ? body.caption.hi : body.captionHi || en,
        { maxLength: 1000, multiline: true }
      );
      next.caption = { en, hi: hi || en };
    }
    if (body.event !== undefined) next.event = sanitizeText(body.event, { maxLength: 150 });
    if (body.eventDate !== undefined) next.eventDate = String(body.eventDate).trim().slice(0, 10);
    if (body.centre !== undefined) next.centre = sanitizeText(body.centre, { maxLength: 60 });
    if (body.visibility !== undefined) {
      next.visibility = body.visibility === 'private' ? 'private' : 'public';
    }

    items[idx] = next;
    writeGalleryItems(items);

    return res.status(200).json({ item: next });
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ error: 'Query parameter id is required.' });
    }

    const items = readGalleryItems();
    const idx = items.findIndex((x) => String(x.id) === String(id));
    if (idx === -1) {
      return res.status(404).json({ error: 'Photo not found.' });
    }

    const existing = items[idx];
    const isOwner = String(existing.uploadedBy || '').toLowerCase() === String(session.username).toLowerCase();
    if (!isOwner && !(session.role === 'super_admin' && existing.visibility !== 'private')) {
      return res.status(403).json({
        error: 'Only the photo uploader (or Super Admin for public items) can delete this photo.',
      });
    }

    items.splice(idx, 1);
    writeGalleryItems(items);

    // Clean up local file inside public/uploads/gallery if no remaining record references it
    if (
      typeof existing.imageUrl === 'string' &&
      existing.imageUrl.startsWith('/uploads/gallery/') &&
      !items.some((x) => x.imageUrl === existing.imageUrl)
    ) {
      try {
        const localFile = path.join(process.cwd(), 'public', existing.imageUrl.replace(/^\/+/, ''));
        if (fs.existsSync(localFile)) {
          fs.unlinkSync(localFile);
        }
      } catch {
        // Ignore non-fatal file cleanup errors
      }
    }

    return res.status(200).json({ ok: true, deletedId: id });
  }

  res.setHeader('Allow', ['GET', 'POST', 'PATCH', 'DELETE']);
  return res.status(405).json({ error: 'Method Not Allowed' });
}
