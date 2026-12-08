/**
 * Client & Server Search Engine Utility (Fuse.js)
 * Implements weighted typo-tolerant search, highlighted snippets, section filtering,
 * and "Did you mean?" suggestions.
 * @file lib/search.js
 */

import Fuse from 'fuse.js';

let cachedIndexPayload = null;
let cachedFuseInstance = null;
let cachedKeywordsList = null;

/**
 * Standard Fuse.js search options with weights conforming to AGENTS.md §6
 * (title > keywords > body)
 */
export const DEFAULT_FUSE_OPTIONS = {
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'keywords', weight: 0.3 },
    { name: 'body', weight: 0.2 },
  ],
  threshold: 0.38,
  ignoreLocation: true,
  includeMatches: true,
  includeScore: true,
  minMatchCharLength: 2,
};

/**
 * Loads the search index payload from /search-index.json (or local fs during testing)
 * @returns {Promise<{ items: Array<object>, fuseOptions: object }>}
 */
export async function loadSearchIndex() {
  if (cachedIndexPayload) {
    return cachedIndexPayload;
  }

  // Browser environment with native fetch
  if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
    try {
      const res = await window.fetch('/search-index.json');
      if (res.ok) {
        cachedIndexPayload = await res.json();
        return cachedIndexPayload;
      }
    } catch (err) {
      console.error('Failed to load /search-index.json:', err);
    }
  }

  // Node.js SSR / Testing environment
  if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
    try {
      const nativeRequire =
        typeof __non_webpack_require__ === 'function'
          ? __non_webpack_require__
          : typeof require === 'function'
            ? require
            : null;

      if (nativeRequire) {
        const fs = nativeRequire('fs');
        const path = nativeRequire('path');
        const filePath = path.join(process.cwd(), 'public', 'search-index.json');
        if (fs.existsSync(filePath)) {
          cachedIndexPayload = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          return cachedIndexPayload;
        }
      }
    } catch {
      // Fallback in environments without filesystem access
    }
  }

  return { items: [], fuseOptions: DEFAULT_FUSE_OPTIONS };
}

/**
 * Computes Levenshtein distance between two strings
 */
function levenshteinDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * Generates a "Did you mean?" keyword suggestion from the index vocabulary
 * @param {string} query
 * @param {Array<object>} items
 * @returns {string|null}
 */
export function getDidYouMeanSuggestion(query, items) {
  if (!query || query.trim().length < 3) return null;

  const cleanQuery = query.trim().toLowerCase();

  // Build unique keyword tokens
  if (!cachedKeywordsList && items && items.length > 0) {
    const wordSet = new Set();
    items.forEach((item) => {
      // Split title, section, and keywords into words
      const combined = `${item.title} ${item.section} ${item.keywords || ''}`
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/gi, ' ');
      combined.split(/\s+/).forEach((w) => {
        if (w.length >= 3 && !w.startsWith('http')) {
          wordSet.add(w);
        }
      });
    });
    cachedKeywordsList = Array.from(wordSet);
  }

  if (!cachedKeywordsList || cachedKeywordsList.length === 0) return null;

  // If query is an exact match for a known keyword, no suggestion needed
  if (cachedKeywordsList.includes(cleanQuery)) {
    return null;
  }

  let bestCandidate = null;
  let minDistance = 3; // Maximum distance to consider a typo

  for (const word of cachedKeywordsList) {
    const dist = levenshteinDistance(cleanQuery, word);
    if (dist < minDistance && dist > 0) {
      minDistance = dist;
      bestCandidate = word;
      if (dist === 1) break; // Close enough match found
    }
  }

  return bestCandidate;
}

/**
 * Wraps matched substrings in a text with a highlight marker
 * @param {string} text
 * @param {Array<[number, number]>} indices
 * @returns {string}
 */
export function highlightMatches(text, indices = []) {
  if (!text || !indices || indices.length === 0) return text;

  // Sort indices ascending
  const sorted = [...indices].sort((a, b) => a[0] - b[0]);
  let result = '';
  let lastIndex = 0;

  for (const [start, end] of sorted) {
    if (start < lastIndex) continue; // Skip overlaps
    result += text.slice(lastIndex, start);
    result += `<mark style="background-color: #fef08a; padding: 2px 4px; border-radius: 2px; font-weight: 600;">${text.slice(start, end + 1)}</mark>`;
    lastIndex = end + 1;
  }
  result += text.slice(lastIndex);

  return result;
}

/**
 * Main Search Function
 * @param {string} query
 * @param {{
 *   locale?: string,
 *   section?: string,
 *   limit?: number
 * }} options
 * @returns {Promise<{
 *   results: Array<object>,
 *   total: number,
 *   suggestion: string|null,
 *   query: string
 * }>}
 */
export async function executeSearch(query, options = {}) {
  const { locale, section, limit = 20 } = options;
  const indexData = await loadSearchIndex();
  let allItems = indexData.items || [];

  if (!query || !query.trim()) {
    return {
      results: [],
      total: 0,
      suggestion: null,
      query: '',
    };
  }

  const trimmedQuery = query.trim();

  // Filter items by locale if specified
  let searchPool = allItems;
  if (locale) {
    searchPool = allItems.filter((item) => item.locale === locale || !item.locale);
  }

  // Filter items by section if specified and not 'All'
  if (section && section.toLowerCase() !== 'all') {
    searchPool = searchPool.filter((item) => item.section.toLowerCase() === section.toLowerCase());
  }

  const fuseOptions = {
    ...DEFAULT_FUSE_OPTIONS,
    ...(indexData.fuseOptions || {}),
  };

  const fuse = new Fuse(searchPool, fuseOptions);
  const rawResults = fuse.search(trimmedQuery);

  const formattedResults = rawResults.slice(0, limit).map(({ item, matches, score }) => {
    // Generate highlighted title and snippet
    let highlightedTitle = item.title;
    let snippet = item.body ? item.body.slice(0, 180) + '...' : '';

    if (matches && matches.length > 0) {
      const titleMatch = matches.find((m) => m.key === 'title');
      if (titleMatch) {
        highlightedTitle = highlightMatches(titleMatch.value, titleMatch.indices);
      }

      const bodyMatch = matches.find((m) => m.key === 'body');
      if (bodyMatch && bodyMatch.indices && bodyMatch.indices.length > 0) {
        // Center snippet around first match in body
        const firstIndex = bodyMatch.indices[0][0];
        const snippetStart = Math.max(0, firstIndex - 50);
        const snippetEnd = Math.min(bodyMatch.value.length, firstIndex + 130);
        const snippetRaw = bodyMatch.value.slice(snippetStart, snippetEnd);

        // Adjust indices relative to slice
        const adjustedIndices = bodyMatch.indices
          .filter(([s, e]) => s >= snippetStart && e <= snippetEnd)
          .map(([s, e]) => [s - snippetStart, e - snippetStart]);

        snippet =
          (snippetStart > 0 ? '...' : '') +
          highlightMatches(snippetRaw, adjustedIndices) +
          (snippetEnd < bodyMatch.value.length ? '...' : '');
      }
    }

    return {
      ...item,
      score,
      highlightedTitle,
      snippet,
    };
  });

  // Calculate "did you mean" suggestion if 0 or 1 result
  let suggestion = null;
  if (formattedResults.length <= 1) {
    suggestion = getDidYouMeanSuggestion(trimmedQuery, searchPool);
  }

  return {
    results: formattedResults,
    total: rawResults.length,
    suggestion,
    query: trimmedQuery,
  };
}
