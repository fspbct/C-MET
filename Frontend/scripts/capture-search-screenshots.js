const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function capture() {
  const outputDir = path.resolve(__dirname, '../docs/screenshots');
  const artifactDir = '/home/ravi/.gemini/antigravity/brain/4610292a-4b0c-4557-bff5-3a0abf2074c6';
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--ignore-certificate-errors'],
  });

  try {
    // 1. Desktop Search Page with query
    console.log('Capturing search-page-desktop...');
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      isMobile: false,
    });
    const desktopPage = await desktopContext.newPage();
    await desktopPage.goto('http://127.0.0.1:3020/search?q=LTCC', { waitUntil: 'networkidle' });
    await desktopPage.waitForTimeout(800);

    const deskPath = path.join(outputDir, 'search-page-desktop.png');
    const deskArtPath = path.join(artifactDir, 'search-page-desktop.png');
    await desktopPage.screenshot({ path: deskPath, fullPage: true });
    fs.copyFileSync(deskPath, deskArtPath);
    console.log(`Saved ${deskPath}`);
    await desktopContext.close();

    // 2. Mobile Search Page
    console.log('Capturing search-page-mobile...');
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto('http://127.0.0.1:3020/search?q=LTCC', { waitUntil: 'networkidle' });
    await mobilePage.waitForTimeout(800);

    const mobPath = path.join(outputDir, 'search-page-mobile.png');
    const mobArtPath = path.join(artifactDir, 'search-page-mobile.png');
    await mobilePage.screenshot({ path: mobPath, fullPage: true });
    fs.copyFileSync(mobPath, mobArtPath);
    console.log(`Saved ${mobPath}`);
    await mobileContext.close();

    // 3. Search Dialog Open via hotkey
    console.log('Capturing search-dialog-desktop...');
    const dialogContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      isMobile: false,
    });
    const dialogPage = await dialogContext.newPage();
    await dialogPage.goto('http://127.0.0.1:3020/', { waitUntil: 'networkidle' });
    // Trigger search dialog
    await dialogPage.keyboard.press('/');
    await dialogPage.waitForTimeout(400);
    // Type query
    await dialogPage.keyboard.type('RoHS');
    await dialogPage.waitForTimeout(600);

    const dialogPath = path.join(outputDir, 'search-dialog-desktop.png');
    const dialogArtPath = path.join(artifactDir, 'search-dialog-desktop.png');
    await dialogPage.screenshot({ path: dialogPath });
    fs.copyFileSync(dialogPath, dialogArtPath);
    console.log(`Saved ${dialogPath}`);
    await dialogContext.close();
  } finally {
    await browser.close();
  }
}

capture().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
