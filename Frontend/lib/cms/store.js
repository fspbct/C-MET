/**
 * Server-side JSON CMS Store with Draft -> In Review -> Published -> Archived Workflow
 * Provides REST-compatible filtering, sorting, pagination, and audit history.
 * @file lib/cms/store.js
 */

import fs from 'fs';
import path from 'path';
import { compareNewestFirst, isRecentItem } from './sort';

const DATA_DIR = path.join(process.cwd(), 'data');

export const COLLECTION_FILES = {
  notices: 'notices.json',
  projects: 'projects.json',
  publications: 'publications.json',
  products: 'products.json',
  downloads: 'downloads.json',
  staff: 'staff-directory.json',
  hero: 'hero-slides.json',
};

export function readCollection(collectionName) {
  const fileName = COLLECTION_FILES[collectionName];
  if (!fileName) {
    throw new Error(`Unknown CMS collection: ${collectionName}`);
  }
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`Failed to read collection ${collectionName}:`, err.message);
    return [];
  }
}

export function writeCollection(collectionName, items) {
  const fileName = COLLECTION_FILES[collectionName];
  if (!fileName) {
    throw new Error(`Unknown CMS collection: ${collectionName}`);
  }
  const filePath = path.join(DATA_DIR, fileName);
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(items, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
  return items;
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

/**
 * Extracts localized string cleanly from { en, hi } object or plain string
 */
export function pickLocaleText(value, locale = 'en') {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    return value[locale] || value.en || value.hi || '';
  }
  return String(value);
}

/**
 * Queries a collection with filtering, search, pagination & strict workflow visibility
 * @param {string} collectionName
 * @param {object} query
 */
export function queryCollection(collectionName, query = {}) {
  const {
    type,
    kind,
    status,
    workflowStatus = 'published',
    includeAllWorkflows = false,
    centre,
    year,
    q,
    page = 1,
    pageSize = 15,
  } = query;

  let items = readCollection(collectionName);

  // Strict public visibility gate: end users only see published (or archived when requested)
  if (!includeAllWorkflows) {
    if (workflowStatus === 'archived') {
      items = items.filter(
        (item) => item.workflowStatus === 'archived' || item.status === 'archived'
      );
    } else if (workflowStatus === 'published_or_archived') {
      items = items.filter(
        (item) =>
          item.workflowStatus === 'published' ||
          item.workflowStatus === 'archived' ||
          !item.workflowStatus
      );
    } else {
      items = items.filter(
        (item) => item.workflowStatus === 'published' || !item.workflowStatus
      );
    }
  } else if (workflowStatus && workflowStatus !== 'all') {
    items = items.filter((item) => (item.workflowStatus || 'published') === workflowStatus);
  }

  if (type && type !== 'all') {
    items = items.filter((item) => String(item.type || '').toLowerCase() === String(type).toLowerCase());
  }

  if (kind && kind !== 'all') {
    items = items.filter((item) => String(item.kind || '').toLowerCase() === String(kind).toLowerCase());
  }

  if (status && status !== 'all') {
    items = items.filter(
      (item) => String(item.status || '').toLowerCase() === String(status).toLowerCase()
    );
  }

  if (centre && centre !== 'all') {
    items = items.filter((item) =>
      String(item.centre || '')
        .toLowerCase()
        .includes(String(centre).toLowerCase())
    );
  }

  if (year && year !== 'all') {
    items = items.filter((item) => {
      const itemYear = String(item.year || (item.publishedOn || '').slice(0, 4));
      return itemYear === String(year);
    });
  }

  if (q && String(q).trim()) {
    const needle = String(q).toLowerCase().trim();
    items = items.filter((item) => JSON.stringify(item).toLowerCase().includes(needle));
  }

  // Sort newest first by updatedAt or publishedOn
  const nowMs = Date.now();
  items.sort(compareNewestFirst);
  items = items.map((item) => ({
    ...item,
    isNew: isRecentItem(item, nowMs),
  }));

  const total = items.length;
  const numericPage = Math.max(1, parseInt(page, 10) || 1);
  const numericPageSize = Math.max(1, Math.min(100, parseInt(pageSize, 10) || 15));
  const startIdx = (numericPage - 1) * numericPageSize;
  const pagedItems = items.slice(startIdx, startIdx + numericPageSize);

  return {
    items: pagedItems,
    page: numericPage,
    pageSize: numericPageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / numericPageSize)),
  };
}
