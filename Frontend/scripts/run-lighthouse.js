const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const urls = [
  { name: 'Home', path: '/' },
  { name: 'Centres List', path: '/centres' },
  { name: 'Pune Centre Detail', path: '/centres/pune' },
  { name: 'Search Page', path: '/search?q=materials' },
];

const results = [];

for (const target of urls) {
  const fullUrl = `http://127.0.0.1:3020${target.path}`;
  const slug = target.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const desktopOut = path.join('/tmp', `lh-desktop-${slug}.json`);
  const mobileOut = path.join('/tmp', `lh-mobile-${slug}.json`);

  console.log(`Auditing ${target.name} (${fullUrl})...`);

  try {
    // Desktop audit
    execSync(
      `npx lighthouse "${fullUrl}" --chrome-flags="--headless --no-sandbox" --preset=desktop --output=json --output-path="${desktopOut}" --no-enable-error-reporting --quiet`,
      { stdio: 'inherit' }
    );
    const dReport = JSON.parse(fs.readFileSync(desktopOut, 'utf8'));

    // Mobile audit
    execSync(
      `npx lighthouse "${fullUrl}" --chrome-flags="--headless --no-sandbox" --output=json --output-path="${mobileOut}" --no-enable-error-reporting --quiet`,
      { stdio: 'inherit' }
    );
    const mReport = JSON.parse(fs.readFileSync(mobileOut, 'utf8'));

    results.push({
      Page: target.name,
      Route: target.path,
      'Desktop Perf': Math.round((dReport.categories.performance?.score || 0) * 100),
      'Mobile Perf': Math.round((mReport.categories.performance?.score || 0) * 100),
      Accessibility: Math.round((dReport.categories.accessibility?.score || 0) * 100),
      'Best Practices': Math.round((dReport.categories['best-practices']?.score || 0) * 100),
      SEO: Math.round((dReport.categories.seo?.score || 0) * 100),
    });
  } catch (err) {
    console.error(`Error auditing ${target.name}:`, err.message);
  }
}

console.log('\n================ COMPREHENSIVE LIGHTHOUSE AUDIT REPORT ================');
console.table(results);
fs.writeFileSync('docs/lighthouse-results.json', JSON.stringify(results, null, 2));
console.log('Saved report to docs/lighthouse-results.json');
