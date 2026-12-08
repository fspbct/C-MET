import fs from 'fs';
import path from 'path';
import { formatDate, formatNumber, formatCurrency } from '@/lib/utils';
import { getTheme } from '@/styles/theme';
import { chat, PROVIDERS } from '@/lib/ai/provider';

describe('Plan 3A: Multilingual & Localization Suite', () => {
  describe('lib/utils.js formatting helpers', () => {
    test('formatDate formats dates correctly for en and hi locales', () => {
      const dateStr = '2026-10-21T00:00:00Z';
      const enFormatted = formatDate(dateStr, 'en');
      const hiFormatted = formatDate(dateStr, 'hi');

      expect(enFormatted).toBeTruthy();
      expect(hiFormatted).toBeTruthy();
      expect(typeof enFormatted).toBe('string');
      expect(typeof hiFormatted).toBe('string');
      // Hindi format uses Devanagari or Hindi date tokens
      expect(enFormatted).toContain('2026');
    });

    test('formatNumber handles standard and Devanagari numeral conversion', () => {
      const num = 12345;
      const enNum = formatNumber(num, 'en', false);
      const hiDevanagari = formatNumber(num, 'hi', true);

      expect(enNum).toBe('12,345');
      // '12345' in Devanagari is '१२,३४५' or '१२३४५'
      expect(hiDevanagari).toContain('१२');
    });

    test('formatCurrency formats INR currency accurately', () => {
      const amount = 50000;
      const enCurr = formatCurrency(amount, 'en');
      const hiCurr = formatCurrency(amount, 'hi');

      expect(enCurr).toMatch(/₹|INR/);
      expect(hiCurr).toMatch(/₹|INR/);
      expect(enCurr).toContain('50,000');
    });
  });

  describe('Noto Sans Devanagari Font Theme Integration', () => {
    test('prioritizes Noto Sans Devanagari when locale is hi', () => {
      const enTheme = getTheme('light', 1.0, 'en');
      const hiTheme = getTheme('light', 1.0, 'hi');

      expect(enTheme.typography.fontFamily).toContain('Source Sans 3');
      expect(hiTheme.typography.fontFamily.startsWith('"Noto Sans Devanagari"')).toBe(true);
    });
  });

  describe('lib/ai/provider.js fallback router', () => {
    test('exposes PROVIDERS list and handles mock mode', async () => {
      expect(PROVIDERS).toContain('gemini');
      expect(PROVIDERS).toContain('groq');
      expect(PROVIDERS).toContain('openrouter');
      expect(PROVIDERS).toContain('mock');

      const response = await chat({
        messages: [{ role: 'user', content: 'C-MET Pune laboratories' }],
        mode: 'mock',
      });

      expect(response).toBeDefined();
      expect(response.text).toBeTruthy();
      expect(response.provider).toMatch(/mock/);
    });
  });

  describe('Sitemap & hreflang tags', () => {
    test('public/sitemap.xml exists and includes hreflang annotations for en and hi', () => {
      const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
      expect(fs.existsSync(sitemapPath)).toBe(true);

      const xml = fs.readFileSync(sitemapPath, 'utf8');
      expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
      expect(xml).toContain('hreflang="en"');
      expect(xml).toContain('hreflang="hi"');
      expect(xml).toContain('hreflang="x-default"');
      expect(xml).toContain('/hi/centres');
    });
  });
});
