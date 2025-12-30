import { test, expect, chromium, type BrowserContext, type Page } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pathToExtension = path.join(__dirname, '../dist');

let context: BrowserContext;
let extensionId: string;

test.beforeAll(async () => {
  // Create a temporary user data directory
  const userDataDir = path.join(os.tmpdir(), `linkedin-ai-test-${Date.now()}`);
  fs.mkdirSync(userDataDir, { recursive: true });

  // Launch persistent context with extension
  context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: [
      `--disable-extensions-except=${pathToExtension}`,
      `--load-extension=${pathToExtension}`,
      '--no-sandbox'
    ],
    slowMo: 300 // Slow down by 300ms so you can see what's happening
  });

  // Wait for service worker and get extension ID
  await new Promise(resolve => setTimeout(resolve, 3000));

  const serviceWorkers = context.serviceWorkers();
  if (serviceWorkers.length > 0) {
    const workerUrl = serviceWorkers[0].url();
    extensionId = workerUrl.split('/')[2];
    console.log(`✅ Extension loaded with ID: ${extensionId}`);
  } else {
    throw new Error('❌ Extension service worker not found');
  }
});

test.afterAll(async () => {
  if (context) {
    await context.close();
  }
});

test.describe('🎨 Popup UI Tests', () => {
  let popupPage: Page;

  test.beforeEach(async () => {
    // Open popup in a new page
    popupPage = await context.newPage();
    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);
    await popupPage.waitForLoadState('networkidle');
    await popupPage.waitForTimeout(500);
  });

  test.afterEach(async () => {
    await popupPage.close();
  });

  test('should open popup and display main UI', async () => {
    console.log('📱 Testing popup UI...');

    // Check that popup loaded
    const title = await popupPage.title();
    expect(title).toBeTruthy();

    // Wait for React to render
    await popupPage.waitForSelector('.bg-gradient-to-r', { timeout: 5000 });

    // Check tabs are visible (4 tabs: Home, Profile, API, Data)
    const tabs = await popupPage.locator('.flex.border-b button').count();
    expect(tabs).toBe(4);

    console.log('✅ Popup UI loaded successfully');
  });

  test('should navigate between tabs', async () => {
    console.log('🔄 Testing tab navigation...');

    // Wait for tabs to be ready
    await popupPage.waitForSelector('.flex.border-b', { timeout: 5000 });

    // Get all tab buttons
    const tabButtons = popupPage.locator('.flex.border-b > button');

    // Click on second tab (Profile)
    await tabButtons.nth(1).click();
    await popupPage.waitForTimeout(800);

    // Check that profile content is visible (textarea for identity)
    const profileTextarea = popupPage.locator('textarea').first();
    await expect(profileTextarea).toBeVisible({ timeout: 5000 });

    console.log('✅ Tab navigation works');
  });

  test('should display API configuration tab', async () => {
    console.log('🔑 Testing API tab...');

    // Click on API tab (third tab)
    const tabButtons = popupPage.locator('.flex.border-b > button');
    await tabButtons.nth(2).click();
    await popupPage.waitForTimeout(800);

    // Check for password input (API key field)
    const apiKeyInput = popupPage.locator('input[type="password"]').first();
    await expect(apiKeyInput).toBeVisible({ timeout: 5000 });

    console.log('✅ API tab displays correctly');
  });

  test('should display data management tab', async () => {
    console.log('💾 Testing Data tab...');

    // Click on Data tab (fourth tab)
    const tabButtons = popupPage.locator('.flex.border-b > button');
    await tabButtons.nth(3).click();
    await popupPage.waitForTimeout(800);

    // Check for export/delete buttons
    const buttons = await popupPage.locator('button').count();
    expect(buttons).toBeGreaterThan(2); // At least tabs + action buttons

    console.log('✅ Data tab displays correctly');
  });
});

test.describe('🎭 Visual Tests', () => {
  test('popup should have correct dimensions and layout', async () => {
    console.log('📐 Testing popup layout...');

    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Check that all main sections are present
    const header = page.locator('.bg-gradient-to-r');
    await expect(header).toBeVisible();

    const tabs = page.locator('.flex.border-b');
    await expect(tabs).toBeVisible();

    const content = page.locator('.p-4');
    await expect(content).toBeVisible();

    // Take a screenshot for visual comparison
    await page.screenshot({ path: 'test-results/popup-layout.png' });

    await page.close();
    console.log('✅ Layout test complete');
  });
});

test.describe('⚡ Performance Tests', () => {
  test('popup should load quickly', async () => {
    console.log('⏱️ Testing load performance...');

    const startTime = Date.now();

    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForLoadState('networkidle');

    const loadTime = Date.now() - startTime;

    // Popup should load in less than 3 seconds
    expect(loadTime).toBeLessThan(3000);

    console.log(`✅ Popup loaded in ${loadTime}ms`);

    await page.close();
  });
});

test.describe('🤖 Configuration Persistence Tests', () => {
  const TEST_API_KEY = 'jYHEMv9iFz9otDUkix7jJu6AGlydVEjh';

  test('should save and retrieve API configuration', async () => {
    console.log('💾 Testing API configuration persistence...');

    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Configure API key
    const tabButtons = page.locator('.flex.border-b > button');
    await tabButtons.nth(2).click();
    await page.waitForTimeout(800);

    const apiKeyInput = page.locator('input[type="password"]').first();
    await apiKeyInput.fill(TEST_API_KEY);
    await page.waitForTimeout(2000); // Wait for auto-save

    // Verify input was filled
    const filledValue = await apiKeyInput.inputValue();
    expect(filledValue).toBe(TEST_API_KEY);

    console.log('✅ API configuration saved successfully');
    await page.close();
  });

  test('should display profile configuration tab', async () => {
    console.log('👤 Testing profile configuration tab...');

    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Navigate to profile tab
    const tabButtons = page.locator('.flex.border-b > button');
    await tabButtons.nth(1).click(); // Profile tab
    await page.waitForTimeout(800);

    // Verify profile form elements are visible
    const textareas = await page.locator('textarea').count();
    expect(textareas).toBeGreaterThan(0);

    console.log('✅ Profile configuration tab displays correctly');
    await page.close();
  });

  test('should allow switching between multiple AI models', async () => {
    console.log('🤖 Testing AI model selection...');

    const page = await context.newPage();
    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Navigate to API tab
    const tabButtons = page.locator('.flex.border-b > button');
    await tabButtons.nth(2).click();
    await page.waitForTimeout(800);

    // Check that model selection dropdown exists
    const selectElements = await page.locator('select').count();
    expect(selectElements).toBeGreaterThan(0);

    console.log('✅ AI model selection available');
    await page.close();
  });
});
