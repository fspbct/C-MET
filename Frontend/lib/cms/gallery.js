import fs from 'fs';
import path from 'path';
import { isRecentItem } from './sort';

function getGalleryFilePath() {
  return process.env.CMET_GALLERY_FILE || path.join(process.cwd(), 'data', 'gallery.json');
}

export function readGalleryItems() {
  const filePath = getGalleryFilePath();
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGalleryItems(items) {
  const filePath = getGalleryFilePath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(items, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function getGallerySortScore(item) {
  const eventMs = item?.eventDate ? new Date(item.eventDate).getTime() : 0;
  const createdMs = item?.createdAt ? new Date(item.createdAt).getTime() : 0;
  const updatedMs = item?.updatedAt ? new Date(item.updatedAt).getTime() : 0;
  const safe = (v) => (Number.isFinite(v) ? v : 0);
  return {
    primaryMs: Math.max(safe(eventMs), safe(createdMs)),
    exactMs: Math.max(safe(updatedMs), safe(createdMs), safe(eventMs)),
  };
}

export function compareGalleryNewestFirst(a, b) {
  const sa = getGallerySortScore(a);
  const sb = getGallerySortScore(b);
  if (sb.primaryMs !== sa.primaryMs) {
    return sb.primaryMs - sa.primaryMs;
  }
  return sb.exactMs - sa.exactMs;
}

export function localizeGalleryItem(item, locale = 'en') {
  if (!item) return null;
  const pick = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    return val[locale] || val.en || val.hi || '';
  };
  return {
    ...item,
    titleText: pick(item.title),
    captionText: pick(item.caption),
  };
}

/**
 * Queries gallery photos enforcing strict Public / Private visibility rules:
 * - Public visitors: strictly visibility === 'public'
 * - Authenticated users (`scope === 'manage'`): visibility === 'public' OR uploadedBy === viewer.username
 */
export function queryGalleryItems({
  scope = 'public',
  viewer = null,
  event = 'all',
  centre = 'all',
  uploadedBy = 'all',
  visibility = 'all',
  dateFrom = '',
  dateTo = '',
  q = '',
  locale = 'en',
} = {}) {
  const all = readGalleryItems();
  const viewerUsername = viewer?.username ? String(viewer.username).toLowerCase() : '';
  const isManagerView = scope === 'manage' && Boolean(viewerUsername);

  // Privacy isolation layer
  const accessible = all.filter((item) => {
    const vis = item.visibility === 'private' ? 'private' : 'public';
    if (!isManagerView) {
      return vis === 'public';
    }
    return vis === 'public' || String(item.uploadedBy || '').toLowerCase() === viewerUsername;
  });

  // Build facets from all accessible items
  const eventSet = new Set();
  const centreSet = new Set(['Pune', 'Hyderabad', 'Thrissur', 'All Centres']);
  const uploaderMap = new Map();

  accessible.forEach((item) => {
    if (item.event) eventSet.add(item.event);
    if (item.centre) centreSet.add(item.centre);
    const uKey = String(item.uploadedBy || '').toLowerCase();
    if (uKey && !uploaderMap.has(uKey)) {
      uploaderMap.set(uKey, {
        username: item.uploadedBy,
        name: item.uploadedByName || item.uploadedBy,
      });
    }
  });

  const normEvent = String(event || 'all').trim().toLowerCase();
  const normCentre = String(centre || 'all').trim().toLowerCase();
  const normUploader = String(uploadedBy || 'all').trim().toLowerCase();
  const normVis = String(visibility || 'all').trim().toLowerCase();
  const normFrom = String(dateFrom || '').trim().slice(0, 10);
  const normTo = String(dateTo || '').trim().slice(0, 10);
  const needle = String(q || '').trim().toLowerCase();

  let filtered = accessible.filter((item) => {
    if (normEvent !== 'all' && String(item.event || '').toLowerCase() !== normEvent) {
      return false;
    }
    if (normCentre !== 'all' && String(item.centre || '').toLowerCase() !== normCentre) {
      return false;
    }
    if (normUploader !== 'all' && String(item.uploadedBy || '').toLowerCase() !== normUploader) {
      return false;
    }
    if (isManagerView) {
      const itemVis = item.visibility === 'private' ? 'private' : 'public';
      const isMine = String(item.uploadedBy || '').toLowerCase() === viewerUsername;
      if (normVis === 'mine' && !isMine) return false;
      if (normVis === 'private' && !(itemVis === 'private' && isMine)) return false;
      if (normVis === 'public' && itemVis !== 'public') return false;
    }
    const itemDate = String(item.eventDate || '').slice(0, 10);
    if (normFrom && (!itemDate || itemDate < normFrom)) return false;
    if (normTo && (!itemDate || itemDate > normTo)) return false;

    if (needle) {
      const haystack = [
        typeof item.title === 'object' ? `${item.title.en || ''} ${item.title.hi || ''}` : item.title,
        typeof item.caption === 'object' ? `${item.caption.en || ''} ${item.caption.hi || ''}` : item.caption,
        item.event,
        item.centre,
        item.uploadedByName,
        item.uploadedBy,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  const nowMs = Date.now();
  filtered = filtered.sort(compareGalleryNewestFirst).map((item) => ({
    ...localizeGalleryItem(item, locale),
    isNew: isRecentItem(
      {
        publishedOn: item.eventDate,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        workflowStatus: 'published',
      },
      nowMs
    ),
  }));

  return {
    items: filtered,
    total: filtered.length,
    facets: {
      events: Array.from(eventSet).sort((a, b) => a.localeCompare(b)),
      centres: Array.from(centreSet).sort(),
      uploaders: Array.from(uploaderMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    },
  };
}
