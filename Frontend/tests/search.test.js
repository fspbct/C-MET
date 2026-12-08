import fs from 'fs';
import path from 'path';
import {
  loadSearchIndex,
  executeSearch,
  getDidYouMeanSuggestion,
  highlightMatches,
  DEFAULT_FUSE_OPTIONS,
} from '@/lib/search';

describe('Plan 3B: Search & SEO Verification Suite', () => {
  const indexPath = path.join(process.cwd(), 'public', 'search-index.json');
  const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');

  describe('Search Index Generation & Weights', () => {
    test('public/search-index.json exists and contains structured index items', () => {
      expect(fs.existsSync(indexPath)).toBe(true);
      const data = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));

      expect(Array.isArray(data.items)).toBe(true);
      expect(data.items.length).toBeGreaterThan(20);
      expect(data.fuseOptions).toBeDefined();

      // Check first item schema
      const sample = data.items[0];
      expect(sample).toHaveProperty('id');
      expect(sample).toHaveProperty('title');
      expect(sample).toHaveProperty('section');
      expect(sample).toHaveProperty('keywords');
      expect(sample).toHaveProperty('body');
      expect(sample).toHaveProperty('url');
      expect(sample).toHaveProperty('locale');
    });

    test('verifies Fuse.js weights: title > keywords > body', () => {
      const data = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
      const keys = data.fuseOptions.keys;

      const titleKey = keys.find((k) => k.name === 'title');
      const keywordsKey = keys.find((k) => k.name === 'keywords');
      const bodyKey = keys.find((k) => k.name === 'body');

      expect(titleKey).toBeDefined();
      expect(keywordsKey).toBeDefined();
      expect(bodyKey).toBeDefined();

      expect(titleKey.weight).toBeGreaterThan(keywordsKey.weight);
      expect(keywordsKey.weight).toBeGreaterThan(bodyKey.weight);
    });
  });

  describe('Search Execution & Typo Tolerance', () => {
    test('executes search returning relevant items for "Pune"', async () => {
      const { results, total } = await executeSearch('Pune', { locale: 'en' });
      expect(total).toBeGreaterThan(0);
      expect(results.length).toBeGreaterThan(0);
      const puneMatch = results.find((r) => r.title.includes('Pune') || r.body.includes('Pune'));
      expect(puneMatch).toBeDefined();
    });

    test('demonstrates typo tolerance (e.g. "rhos" matches "RoHS")', async () => {
      const { results, total } = await executeSearch('rhos', { locale: 'en' });
      expect(total).toBeGreaterThan(0);
      const rohsMatch = results.find(
        (r) => r.title.toLowerCase().includes('rohs') || r.body.toLowerCase().includes('rohs')
      );
      expect(rohsMatch).toBeDefined();
    });

    test('filters search results strictly by section', async () => {
      const { results } = await executeSearch('C-MET', {
        locale: 'en',
        section: 'Centres',
      });
      expect(results.length).toBeGreaterThan(0);
      results.forEach((r) => {
        expect(r.section).toBe('Centres');
      });
    });

    test('generates "Did you mean?" suggestion for near-miss words', () => {
      const mockItems = [
        { title: 'Hyderabad Laboratory', section: 'Centres', keywords: 'hyderabad semiconductors' },
        { title: 'RoHS Testing Services', section: 'Services', keywords: 'rohs chemical testing' },
      ];

      const suggestion = getDidYouMeanSuggestion('hyderbad', mockItems);
      expect(suggestion).toBe('hyderabad');
    });

    test('highlights matched indices with HTML mark tags', () => {
      const text = 'Low Temperature Co-Fired Ceramic';
      const indices = [[0, 2]]; // "Low"
      const highlighted = highlightMatches(text, indices);
      expect(highlighted).toContain('<mark');
      expect(highlighted).toContain('Low</mark>');
    });
  });

  describe('SEO Assets: robots.txt and sitemap.xml', () => {
    test('public/robots.txt exists, disallows /api/, and specifies sitemap.xml', () => {
      expect(fs.existsSync(robotsPath)).toBe(true);
      const robots = fs.readFileSync(robotsPath, 'utf-8');
      expect(robots).toContain('Disallow: /api/');
      expect(robots).toContain('Sitemap: https://cmet.gov.in/sitemap.xml');
    });

    test('sitemap includes /search route', () => {
      const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
      const sitemap = fs.readFileSync(sitemapPath, 'utf-8');
      expect(sitemap).toContain('/search');
    });
  });
});
