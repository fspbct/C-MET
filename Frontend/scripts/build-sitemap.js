/**
 * Locale-Aware XML Sitemap Builder
 * Generates public/sitemap.xml with xhtml:link hreflang alternates (en, hi)
 * conforming to Google / GIGW indexing best practices.
 * @file scripts/build-sitemap.js
 */

const fs = require('fs');
const path = require('path');

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cmet.gov.in';

const routes = [
  { path: '', priority: '1.0', changefreq: 'daily' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/about/vision-mission', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/organization', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/staff', priority: '0.8', changefreq: 'weekly' },
  { path: '/about/citizen-charter', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/general-information', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/posh-act', priority: '0.6', changefreq: 'yearly' },
  { path: '/about/public-grievances', priority: '0.7', changefreq: 'monthly' },
  { path: '/about/website-certification', priority: '0.6', changefreq: 'yearly' },
  { path: '/centres', priority: '0.9', changefreq: 'weekly' },
  { path: '/centres/pune', priority: '0.8', changefreq: 'weekly' },
  { path: '/centres/hyderabad', priority: '0.8', changefreq: 'weekly' },
  { path: '/centres/thrissur', priority: '0.8', changefreq: 'weekly' },
  { path: '/research', priority: '0.9', changefreq: 'weekly' },
  { path: '/services', priority: '0.8', changefreq: 'monthly' },
  { path: '/services/rohs', priority: '0.9', changefreq: 'weekly' },
  { path: '/facilities', priority: '0.8', changefreq: 'monthly' },
  { path: '/facilities/coe-ewaste', priority: '0.9', changefreq: 'weekly' },
  { path: '/products', priority: '0.8', changefreq: 'monthly' },
  { path: '/technologies', priority: '0.8', changefreq: 'monthly' },
  { path: '/jobs', priority: '0.9', changefreq: 'daily' },
  { path: '/tenders', priority: '0.9', changefreq: 'daily' },
  { path: '/eoi', priority: '0.8', changefreq: 'weekly' },
  { path: '/rfp', priority: '0.8', changefreq: 'weekly' },
  { path: '/rti', priority: '0.8', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'monthly' },
  { path: '/search', priority: '0.7', changefreq: 'weekly' },
  { path: '/policies', priority: '0.5', changefreq: 'yearly' },
  { path: '/privacy-policy', priority: '0.5', changefreq: 'yearly' },
  { path: '/terms', priority: '0.5', changefreq: 'yearly' },
  { path: '/disclaimer', priority: '0.5', changefreq: 'yearly' },
  { path: '/accessibility', priority: '0.6', changefreq: 'yearly' },
  { path: '/sitemap', priority: '0.6', changefreq: 'monthly' },
];

function buildSitemapXml() {
  const currentDate = new Date().toISOString().split('T')[0];

  const urlsXml = routes
    .map((route) => {
      const enUrl = `${SITE_URL}/en${route.path}`;
      const hiUrl = `${SITE_URL}/hi${route.path}`;
      const defaultUrl = `${SITE_URL}${route.path}`;

      return `  <url>
    <loc>${defaultUrl}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />
    <xhtml:link rel="alternate" hreflang="hi" href="${hiUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${defaultUrl}" />
    <lastmod>${currentDate}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlsXml}
</urlset>`;
}

const sitemapXml = buildSitemapXml();
const publicPath = path.resolve(__dirname, '../public/sitemap.xml');
fs.writeFileSync(publicPath, sitemapXml, 'utf-8');
console.log(`✓ Generated locale-aware sitemap with ${routes.length} routes at ${publicPath}`);
