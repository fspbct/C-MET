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
    // 1. Desktop Chat Widget
    console.log('Capturing chat-widget-desktop...');
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      isMobile: false,
    });
    const desktopPage = await desktopContext.newPage();
    await desktopPage.goto('http://127.0.0.1:3020/', { waitUntil: 'networkidle' });

    // Click floating action button
    const fab = desktopPage.locator('button[aria-label="Open C-MET AI Assistant"]');
    await fab.click();
    await desktopPage.waitForTimeout(600);

    // Type query
    const input = desktopPage.locator('input[placeholder*="Ask"], textarea[placeholder*="Ask"]');
    await input.fill('Where is the RoHS testing facility located?');
    await desktopPage.keyboard.press('Enter');

    // Wait for response to stream in
    await desktopPage.waitForTimeout(2000);

    const deskPath = path.join(outputDir, 'chat-widget-desktop.png');
    const deskArtPath = path.join(artifactDir, 'chat-widget-desktop.png');
    await desktopPage.screenshot({ path: deskPath });
    fs.copyFileSync(deskPath, deskArtPath);
    console.log(`Saved ${deskPath}`);
    await desktopContext.close();

    // 2. Mobile Chat Widget
    console.log('Capturing chat-widget-mobile...');
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto('http://127.0.0.1:3020/', { waitUntil: 'networkidle' });

    const mobileFab = mobilePage.locator('button[aria-label="Open C-MET AI Assistant"]');
    await mobileFab.click();
    await mobilePage.waitForTimeout(600);

    const mobPath = path.join(outputDir, 'chat-widget-mobile.png');
    const mobArtPath = path.join(artifactDir, 'chat-widget-mobile.png');
    await mobilePage.screenshot({ path: mobPath });
    fs.copyFileSync(mobPath, mobArtPath);
    console.log(`Saved ${mobPath}`);
    await mobileContext.close();
  } finally {
    await browser.close();
  }
}

capture().catch((err) => {
  console.error('Chat capture failed:', err);
  process.exit(1);
});
