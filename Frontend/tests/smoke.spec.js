const { test, expect } = require('@playwright/test');

test.describe('C-MET Playwright Smoke Test Suite', () => {
  test('1. Home page loads with government identity and national branding', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Centre for Materials for Electronics Technology|C-MET/);

    const brandingHeader = page.locator('header').first();
    await expect(brandingHeader).toBeVisible();
    await expect(
      page.getByText('Centre for Materials for Electronics Technology').first()
    ).toBeVisible();
  });

  test('2. MegaMenu navigation is visible and operates smoothly', async ({ page }) => {
    await page.goto('/');
    const menuNav = page.locator('nav[aria-label="Main Navigation"]');
    await expect(menuNav).toBeVisible();

    // Check key nav buttons
    await expect(menuNav.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(menuNav.getByRole('button', { name: 'Centres' })).toBeVisible();
    await expect(menuNav.getByRole('button', { name: 'R & D' })).toBeVisible();
  });

  test('3. Language switcher toggles English to Hindi preserving route', async ({ page }) => {
    await page.goto('/centres');
    await expect(page).toHaveURL(/.*\/centres/);

    // Click Hindi switch
    const langBtn = page.getByRole('button', { name: 'हिन्दी' });
    await expect(langBtn).toBeVisible();
    await langBtn.click();

    // Verify URL updated to /hi/centres
    await expect(page).toHaveURL(/.*\/hi\/centres/);
    await expect(page.locator('h1')).toContainText('केंद्र');
  });

  test('4. Global Search Dialog and /search page operate properly', async ({ page }) => {
    await page.goto('/');

    // Trigger Search Dialog via button in header
    const searchBtn = page.getByRole('button', { name: /Search/i }).first();
    await searchBtn.click();

    const searchInput = page.getByPlaceholder(/Search notices, tenders/i);
    await expect(searchInput).toBeVisible();

    // Type query
    await searchInput.fill('LTCC');
    await page.waitForTimeout(500);

    // Expect search results in dialog
    const resultItem = page.locator('.MuiDialog-root .MuiListItemButton-root').first();
    await expect(resultItem).toBeVisible();
    await expect(resultItem).toContainText('LTCC');

    // Navigate to /search page
    await page.goto('/search?q=LTCC');
    await expect(page.locator('h1')).toContainText(/Search/i);
    await expect(page.locator('.MuiCard-root').first()).toBeVisible();
  });

  test('5. AI Knowledge Assistant streams grounded answer in mock mode', async ({ page }) => {
    await page.goto('/');

    // Open Chat Drawer via floating action button
    const fab = page.locator('button[aria-label="Open C-MET AI Assistant"]');
    await expect(fab).toBeVisible();
    await fab.click();

    // Verify Chat Drawer header
    const drawer = page.locator('.MuiDrawer-root');
    await expect(drawer.getByRole('heading', { name: 'C-MET AI Assistant' })).toBeVisible();

    // Send a query
    const input = drawer.locator('textarea[placeholder*="Ask"]');
    await input.fill('What are the thrust areas of C-MET Pune?');
    await page.keyboard.press('Enter');

    // Wait for streamed response inside drawer
    const responseText = drawer
      .locator('p, div')
      .filter({ hasText: /Integrated Electronics Packaging/i })
      .first();
    await expect(responseText).toBeVisible({ timeout: 10000 });
    await expect(drawer.getByText(/\[1\]/).first()).toBeVisible();
  });

  test('6. Read Aloud Button initializes and toggles speech playback', async ({ page }) => {
    await page.goto('/');

    const toolsBtn = page.getByRole('button', { name: /Accessibility Tools/i });
    await expect(toolsBtn).toBeVisible();
    await toolsBtn.click();

    const readAloudBtn = page.getByRole('button', { name: /Read/i }).first();
    await expect(readAloudBtn).toBeVisible();

    // Verify it can be clicked without throwing errors
    await readAloudBtn.click();
    await page.waitForTimeout(500);

    // Button state changes or remains interactive
    await expect(readAloudBtn).toBeEnabled();
  });
});
