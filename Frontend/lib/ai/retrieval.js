/**
 * Retrieval-Augmented Generation (RAG) Context Retriever
 * Extracts top-k relevant knowledge chunks from public/search-index.json
 * using weighted keyword and fuzzy scoring.
 * @file lib/ai/retrieval.js
 */

import Fuse from 'fuse.js';
import { loadSearchIndex } from '@/lib/search';

const RETRIEVAL_FUSE_OPTIONS = {
  keys: [
    { name: 'title', weight: 0.45 },
    { name: 'keywords', weight: 0.35 },
    { name: 'body', weight: 0.2 },
  ],
  threshold: 0.45,
  ignoreLocation: true,
  includeMatches: true,
  includeScore: true,
  minMatchCharLength: 2,
};

/**
 * Retrieves top-k most relevant content chunks for a user query
 * @param {string} query User query
 * @param {{ k?: number, locale?: string }} options
 * @returns {Promise<Array<{
 *   id: string,
 *   title: string,
 *   section: string,
 *   url: string,
 *   body: string,
 *   score: number
 * }>>}
 */
export async function retrieveContext(query, options = {}) {
  const { k = 4, locale = 'en' } = options;

  if (!query || !query.trim()) {
    return [];
  }

  const cleanQuery = query.trim();
  const indexData = await loadSearchIndex();
  const allItems = indexData.items || [];

  if (allItems.length === 0) {
    return [];
  }

  // Prefer matching locale items; fall back to all items if insufficient results
  const localeItems = allItems.filter((item) => item.locale === locale);
  const candidatePool = localeItems.length >= k ? localeItems : allItems;

  const fuse = new Fuse(candidatePool, RETRIEVAL_FUSE_OPTIONS);
  const searchResults = fuse.search(cleanQuery);

  // If strict threshold returns fewer than 2 results, try query keywords individually
  let topMatches = searchResults.slice(0, k);

  if (topMatches.length === 0) {
    const tokens = cleanQuery.split(/\s+/).filter((w) => w.length >= 3);
    if (tokens.length > 0) {
      const relaxedFuse = new Fuse(candidatePool, {
        ...RETRIEVAL_FUSE_OPTIONS,
        threshold: 0.6,
      });
      const tokenMatches = relaxedFuse.search(tokens.join(' '));
      topMatches = tokenMatches.slice(0, k);
    }
  }

  return topMatches.map(({ item, score }) => ({
    id: item.id,
    title: item.title,
    section: item.section,
    url: item.url,
    body: item.body,
    score: typeof score === 'number' ? +(1 - score).toFixed(3) : 1,
  }));
}
