/**
 * Pure date-based newest-first sorting & "NEW" badge annotation helpers.
 * Safe for both server-side and client-side bundles (zero Node built-ins).
 * @file lib/cms/sort.js
 */

const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

function toSafeMs(val) {
  if (!val) return 0;
  const ms = new Date(val).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

export function getItemSortScores(item) {
  if (!item || typeof item !== 'object') {
    return { primaryMs: 0, exactMs: 0 };
  }
  const pubMs = toSafeMs(item.publishedOn || item.publishDate);
  const yearMs = !pubMs && item.year ? toSafeMs(`${item.year}-01-01`) : 0;
  const primaryMs = Math.max(pubMs, yearMs);

  const revMs = toSafeMs(item.reviewedAt);
  const updMs = toSafeMs(item.updatedAt);
  const creMs = toSafeMs(item.createdAt);
  const exactMs = Math.max(revMs, updMs, creMs, primaryMs);

  return { primaryMs, exactMs };
}

export function compareNewestFirst(a, b) {
  const sa = getItemSortScores(a);
  const sb = getItemSortScores(b);
  if (sb.primaryMs !== sa.primaryMs) {
    return sb.primaryMs - sa.primaryMs;
  }
  return sb.exactMs - sa.exactMs;
}

export function isRecentItem(item, nowMs = Date.now(), windowMs = NEW_WINDOW_MS) {
  if (!item || typeof item !== 'object') return false;
  const wf = String(item.workflowStatus || 'published').toLowerCase();
  const st = String(item.status || '').toLowerCase();
  if (wf === 'archived' || wf === 'draft' || wf === 'in_review' || st === 'archived' || st === 'closed') {
    return false;
  }
  const { primaryMs, exactMs } = getItemSortScores(item);
  const effectiveMs = Math.max(primaryMs, exactMs);
  if (!effectiveMs) return false;
  return nowMs - effectiveMs <= windowMs && effectiveMs <= nowMs + 7 * 24 * 60 * 60 * 1000;
}

export function sortAndMarkNewest(items = [], nowMs = Date.now()) {
  if (!Array.isArray(items)) return [];
  return [...items].sort(compareNewestFirst).map((item) => ({
    ...item,
    isNew: Boolean(item.isNew) || isRecentItem(item, nowMs),
  }));
}
