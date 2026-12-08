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

  const targets = [
    {
      name: 'centres-local-desktop',
      url: 'http://127.0.0.1:3020/en/centres',
      viewport: { width: 1440, height: 900 },
      isMobile: false,
    },
    {
      name: 'centres-local-mobile',
      url: 'http://127.0.0.1:3020/en/centres',
      viewport: { width: 390, height: 844 },
      isMobile: true,
    },
    {
      name: 'centres-legacy-desktop',
      url: 'https://cmet.gov.in/index.php/node/3654',
      viewport: { width: 1440, height: 900 },
      isMobile: false,
    },
    {
      name: 'centres-legacy-mobile',
      url: 'https://cmet.gov.in/index.php/node/3654',
      viewport: { width: 390, height: 844 },
      isMobile: true,
    },
  ];

  for (const target of targets) {
    console.log(`Capturing ${target.name} from ${target.url}...`);
    try {
      const context = await browser.newContext({
        viewport: target.viewport,
        isMobile: target.isMobile,
        ignoreHTTPSErrors: true,
      });
      const page = await context.newPage();
      await page.goto(target.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(1000);

      const filename = `${target.name}.png`;
      const docsPath = path.join(outputDir, filename);
      const artifactPath = path.join(artifactDir, filename);

      await page.screenshot({ path: docsPath, fullPage: false });
      fs.copyFileSync(docsPath, artifactPath);
      console.log(`Saved screenshot to ${docsPath} and ${artifactPath}`);
      await context.close();
    } catch (err) {
      console.error(`Error capturing ${target.name}:`, err.message);
    }
  }

  await browser.close();
  console.log('Capture complete!');
}

capture().catch(console.error);
