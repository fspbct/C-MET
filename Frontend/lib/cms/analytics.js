import fs from 'fs';
import path from 'path';
import { readCollection } from './store';
import { listPublicAdminUsers, getActiveSessionsSummary } from './auth';

function getAnalyticsFile() {
  return process.env.CMET_ANALYTICS_FILE || path.join(process.cwd(), 'data', 'analytics.json');
}

const TRACKED_CONTENT_COLLECTIONS = ['notices', 'projects', 'publications', 'products', 'downloads'];

function createDefaultStore() {
  return {
    totalPageViews: 0,
    totalApiHits: 0,
    pageCounts: {},
    apiCounts: {},
    lastUpdated: null,
  };
}

export function readAnalyticsStore() {
  try {
    const file = getAnalyticsFile();
    if (!fs.existsSync(file)) {
      return createDefaultStore();
    }
    const raw = fs.readFileSync(file, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createDefaultStore();
    }
    return {
      totalPageViews: Number(parsed.totalPageViews) || 0,
      totalApiHits: Number(parsed.totalApiHits) || 0,
      pageCounts: parsed.pageCounts && typeof parsed.pageCounts === 'object' ? parsed.pageCounts : {},
      apiCounts: parsed.apiCounts && typeof parsed.apiCounts === 'object' ? parsed.apiCounts : {},
      lastUpdated: parsed.lastUpdated || null,
    };
  } catch {
    return createDefaultStore();
  }
}

function writeAnalyticsStore(store) {
  // Skip writing to the production analytics file during unrelated Jest suites
  if (process.env.JEST_WORKER_ID && !process.env.CMET_ANALYTICS_FILE) {
    return;
  }
  try {
    const file = getAnalyticsFile();
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${file}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmpPath, file);
  } catch {
    // Non-fatal in read-only or ephemeral environments
  }
}

export function normalizeVisitPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return '';
  const withoutQuery = rawPath.split('?')[0].split('#')[0].trim();
  if (!withoutQuery.startsWith('/')) return '';
  if (withoutQuery.startsWith('/_next') || withoutQuery.startsWith('/api/analytics')) {
    return '';
  }
  if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery.slice(0, 180);
}

/**
 * Records a page view or API call in data/analytics.json.
 * @param {{ kind: 'page' | 'api', path: string }} entry
 */
export function recordVisit({ kind = 'page', path: rawPath }) {
  const cleanPath = normalizeVisitPath(rawPath);
  if (!cleanPath) return null;

  const store = readAnalyticsStore();
  if (kind === 'api') {
    store.totalApiHits += 1;
    const keys = Object.keys(store.apiCounts);
    if (store.apiCounts[cleanPath] !== undefined || keys.length < 200) {
      store.apiCounts[cleanPath] = (Number(store.apiCounts[cleanPath]) || 0) + 1;
    }
  } else {
    store.totalPageViews += 1;
    const keys = Object.keys(store.pageCounts);
    if (store.pageCounts[cleanPath] !== undefined || keys.length < 250) {
      store.pageCounts[cleanPath] = (Number(store.pageCounts[cleanPath]) || 0) + 1;
    }
  }
  store.lastUpdated = new Date().toISOString();
  writeAnalyticsStore(store);
  return store;
}

function resolveItemTitle(item) {
  if (!item) return 'Untitled';
  if (typeof item.title === 'object') {
    return item.title.en || item.title.hi || 'Untitled';
  }
  if (typeof item.title === 'string' && item.title) return item.title;
  if (typeof item.name === 'object') {
    return item.name.en || item.name.hi || 'Untitled';
  }
  return item.name || item.refNo || item.id || 'Untitled';
}

function resolveCategoryKey(collection, item) {
  if (collection === 'notices') {
    const t = String(item.type || '').toLowerCase();
    if (t === 'job') return 'jobs';
    if (t === 'tender') return 'tenders';
    if (t === 'eoi') return 'eoi';
    if (t === 'rfp') return 'rfp';
    if (t === 'internship') return 'internships';
    if (t === 'selected') return 'selectedCandidates';
    if (t === 'circular') return 'circulars';
    return 'otherNotices';
  }
  if (collection === 'publications') {
    return String(item.kind || '').toLowerCase() === 'patent' ? 'patents' : 'publications';
  }
  return collection;
}

function resolveIsoDate(item) {
  const candidate =
    item.publishedOn ||
    item.createdAt ||
    item.updatedAt ||
    (item.year ? `${item.year}-01-01` : '');
  if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(candidate)) {
    return candidate.slice(0, 10);
  }
  return '';
}

/**
 * Aggregates filterable C-MET content statistics across collections.
 */
export function getContentAnalytics({
  centre = 'all',
  uploadedBy = 'all',
  dateFrom = '',
  dateTo = '',
  workflowStatus = 'all',
} = {}) {
  const users = listPublicAdminUsers();
  const userMap = new Map(users.map((u) => [String(u.username).toLowerCase(), u.name]));

  const centreSet = new Set(['Pune', 'Hyderabad', 'Thrissur', 'All Centres']);
  const uploaderMap = new Map();
  const allNormalized = [];

  TRACKED_CONTENT_COLLECTIONS.forEach((collection) => {
    const items = readCollection(collection);
    items.forEach((item) => {
      const itemCentre = String(item.centre || 'Pune HQ').trim();
      if (itemCentre) centreSet.add(itemCentre);

      const rawUploader = String(item.createdBy || item.updatedBy || 'system').trim();
      const uploaderKey = rawUploader.toLowerCase();
      const uploaderDisplay =
        item.createdByName ||
        userMap.get(uploaderKey) ||
        (uploaderKey === 'system' ? 'C-MET Official Archive' : rawUploader);

      if (!uploaderMap.has(uploaderKey)) {
        uploaderMap.set(uploaderKey, { username: rawUploader, name: uploaderDisplay });
      }

      const isoDate = resolveIsoDate(item);
      const wfStatus = item.workflowStatus || 'published';
      const category = resolveCategoryKey(collection, item);

      allNormalized.push({
        id: item.id,
        title: resolveItemTitle(item),
        collection,
        category,
        centre: itemCentre,
        uploadedBy: rawUploader,
        uploadedByName: uploaderDisplay,
        date: isoDate,
        workflowStatus: wfStatus,
        hasFiles: Array.isArray(item.files) && item.files.length > 0,
      });
    });
  });

  const normCentre = String(centre || 'all').trim().toLowerCase();
  const normUploader = String(uploadedBy || 'all').trim().toLowerCase();
  const normWorkflow = String(workflowStatus || 'all').trim().toLowerCase();
  const normFrom = String(dateFrom || '').trim().slice(0, 10);
  const normTo = String(dateTo || '').trim().slice(0, 10);

  const filtered = allNormalized.filter((rec) => {
    if (normCentre && normCentre !== 'all' && rec.centre.toLowerCase() !== normCentre) {
      return false;
    }
    if (normUploader && normUploader !== 'all' && rec.uploadedBy.toLowerCase() !== normUploader) {
      return false;
    }
    if (normWorkflow && normWorkflow !== 'all' && rec.workflowStatus.toLowerCase() !== normWorkflow) {
      return false;
    }
    if (normFrom && (!rec.date || rec.date < normFrom)) {
      return false;
    }
    if (normTo && (!rec.date || rec.date > normTo)) {
      return false;
    }
    return true;
  });

  const byCategory = {
    jobs: 0,
    tenders: 0,
    eoi: 0,
    rfp: 0,
    internships: 0,
    selectedCandidates: 0,
    circulars: 0,
    projects: 0,
    patents: 0,
    publications: 0,
    products: 0,
    downloads: 0,
  };

  const byWorkflowStatus = {
    draft: 0,
    in_review: 0,
    published: 0,
    archived: 0,
  };

  const byCentre = {};
  const uploaderCounts = new Map();
  let withAttachments = 0;

  filtered.forEach((rec) => {
    if (byCategory[rec.category] !== undefined) {
      byCategory[rec.category] += 1;
    }
    if (byWorkflowStatus[rec.workflowStatus] !== undefined) {
      byWorkflowStatus[rec.workflowStatus] += 1;
    }
    byCentre[rec.centre] = (byCentre[rec.centre] || 0) + 1;
    if (rec.hasFiles) withAttachments += 1;

    const uKey = rec.uploadedBy.toLowerCase();
    const prev = uploaderCounts.get(uKey) || {
      username: rec.uploadedBy,
      name: rec.uploadedByName,
      count: 0,
    };
    prev.count += 1;
    uploaderCounts.set(uKey, prev);
  });

  const sortedRecent = [...filtered]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 12);

  return {
    totalRecords: filtered.length,
    unfilteredTotal: allNormalized.length,
    withAttachments,
    byCategory,
    byWorkflowStatus,
    byCentre,
    byUploader: Array.from(uploaderCounts.values()).sort((a, b) => b.count - a.count),
    recentRecords: sortedRecent,
    facets: {
      centres: Array.from(centreSet).sort(),
      uploaders: Array.from(uploaderMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
      workflowStatuses: ['draft', 'in_review', 'published', 'archived'],
    },
  };
}

function toSortedTopList(countsObj, limit = 15) {
  return Object.entries(countsObj || {})
    .map(([itemPath, hits]) => ({ path: itemPath, hits: Number(hits) || 0 }))
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, limit);
}

/**
 * Aggregates registered user metrics, active sessions, and page/API traffic.
 */
export function getUserAndTrafficAnalytics() {
  const users = listPublicAdminUsers();
  const activeUsers = users.filter((u) => u.active !== false).length;
  const inactiveUsers = users.length - activeUsers;

  const byRole = {
    super_admin: 0,
    reviewer: 0,
    admin: 0,
  };
  users.forEach((u) => {
    if (byRole[u.role] !== undefined) {
      byRole[u.role] += 1;
    }
  });

  const sessionSummary = getActiveSessionsSummary();
  const store = readAnalyticsStore();

  return {
    totalRegistered: users.length,
    activeUsers,
    inactiveUsers,
    byRole,
    activeSessionsCount: sessionSummary.activeSessionsCount,
    uniqueLoggedInUsers: sessionSummary.uniqueLoggedInUsers,
    activeUsernames: sessionSummary.activeUsernames,
    totalPageViews: store.totalPageViews,
    totalApiHits: store.totalApiHits,
    totalVisits: store.totalPageViews + store.totalApiHits,
    topPages: toSortedTopList(store.pageCounts, 15),
    topApis: toSortedTopList(store.apiCounts, 15),
    lastUpdated: store.lastUpdated,
  };
}
