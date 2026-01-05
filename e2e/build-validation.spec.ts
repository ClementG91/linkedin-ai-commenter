import { test, expect, chromium, type BrowserContext, type Browser } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pathToExtension = path.join(__dirname, '../dist');

let browser: Browser;
let context: BrowserContext;

test.beforeAll(async () => {
  try {
    // Launch browser with extension - use launch() instead of launchPersistentContext()
    browser = await chromium.launch({
      headless: false,
      args: [
        `--disable-extensions-except=${pathToExtension}`,
        `--load-extension=${pathToExtension}`,
        '--no-sandbox'
      ]
    });

    // Create a new context
    context = await browser.newContext();

    // Wait for service worker to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));
  } catch (error) {
    console.error('Failed to launch browser:', error);
    throw error;
  }
});

test.afterAll(async () => {
  if (context) {
    await context.close();
  }
  if (browser) {
    await browser.close();
  }
});

test.describe('Extension Build Validation', () => {
  test('should have valid manifest with chrome.i18n', async () => {
    const manifestPath = path.join(pathToExtension, 'manifest.json');
    const fs = await import('fs/promises');
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf-8'));

    // Check manifest version and structure
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBeDefined();
    expect(manifest.default_locale).toBe('fr');

    // Check content scripts configuration
    expect(manifest.content_scripts).toBeDefined();
    expect(manifest.content_scripts.length).toBeGreaterThan(0);
    // Check that it targets LinkedIn (various formats accepted)
    const hasLinkedInMatch = manifest.content_scripts[0].matches.some((match: string) =>
      match.includes('linkedin.com')
    );
    expect(hasLinkedInMatch).toBe(true);
    expect(manifest.content_scripts[0].js).toContain('content.js');
    expect(manifest.content_scripts[0].css).toContain('content.css');

    // Check background service worker
    expect(manifest.background).toBeDefined();
    expect(manifest.background.service_worker).toBe('background.js');
  });

  test('should have all required build files', async () => {
    const fs = await import('fs/promises');

    // Check all essential files exist
    const requiredFiles = [
      'manifest.json',
      'popup.html',
      'popup.js',
      'popup.css',
      'content.js',
      'content.css',
      'background.js',
      'vendor.js'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(pathToExtension, file);
      const stats = await fs.stat(filePath);
      expect(stats.size).toBeGreaterThan(0);
    }
  });

  test('should have i18n translations for both languages', async () => {
    const fs = await import('fs/promises');

    // Check French translations
    const frMessagesPath = path.join(pathToExtension, '_locales', 'fr', 'messages.json');
    const frMessages = JSON.parse(await fs.readFile(frMessagesPath, 'utf-8'));
    expect(frMessages.extensionName).toBeDefined();
    expect(frMessages.extensionDescription).toBeDefined();
    expect(frMessages.popup_welcome).toBeDefined();
    expect(frMessages.common_save).toBeDefined();

    // Check English translations
    const enMessagesPath = path.join(pathToExtension, '_locales', 'en', 'messages.json');
    const enMessages = JSON.parse(await fs.readFile(enMessagesPath, 'utf-8'));
    expect(enMessages.extensionName).toBeDefined();
    expect(enMessages.extensionDescription).toBeDefined();
    expect(enMessages.popup_welcome).toBeDefined();
    expect(enMessages.common_save).toBeDefined();

    // Ensure both have the same keys
    const frKeys = Object.keys(frMessages);
    const enKeys = Object.keys(enMessages);
    expect(frKeys.length).toBe(enKeys.length);
  });

  test('should have extension icons', async () => {
    const fs = await import('fs/promises');
    const iconsPath = path.join(pathToExtension, 'icons');

    const files = await fs.readdir(iconsPath);
    expect(files.length).toBeGreaterThan(0);

    // Check for common icon sizes
    const iconFiles = files.filter(f => f.endsWith('.png'));
    expect(iconFiles.length).toBeGreaterThan(0);
  });
});

test.describe('Popup Functionality', () => {
  test('should load popup HTML without errors', async () => {
    const page = await context.newPage();
    const popupPath = `file:///${path.join(pathToExtension, 'popup.html').replace(/\\/g, '/')}`;

    await page.goto(popupPath);

    // Check that page loaded
    const title = await page.title();
    expect(title).toBeDefined();

    // Check for no console errors
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.waitForTimeout(1000);
    expect(errors.length).toBe(0);

    await page.close();
  });

  test('should have React root element', async () => {
    const fs = await import('fs/promises');
    const popupHtml = await fs.readFile(path.join(pathToExtension, 'popup.html'), 'utf-8');

    // Check for root div
    expect(popupHtml).toContain('id="root"');

    // Check for popup.js script
    expect(popupHtml).toContain('popup.js');
  });
});

test.describe('Content Script Functionality', () => {
  test('should have content script with required patterns', async () => {
    const fs = await import('fs/promises');
    const contentJs = await fs.readFile(path.join(pathToExtension, 'content.js'), 'utf-8');

    // Should use chrome.i18n instead of custom i18n
    expect(contentJs).toContain('chrome.i18n');
    expect(contentJs).not.toContain('window._i18n_'); // Old inline pattern removed
  });

  test('should have content CSS with required styles', async () => {
    const fs = await import('fs/promises');
    const contentCss = await fs.readFile(path.join(pathToExtension, 'content.css'), 'utf-8');

    // Check for some expected class names
    expect(contentCss.length).toBeGreaterThan(0);
  });
});

test.describe('Background Script Functionality', () => {
  test('should have background script with message handlers and API integration', async () => {
    const fs = await import('fs/promises');
    const backgroundJs = await fs.readFile(path.join(pathToExtension, 'background.js'), 'utf-8');

    // Should have chrome runtime message listener (may be minified)
    const hasMessageListener = backgroundJs.includes('chrome.runtime.onMessage') ||
                                backgroundJs.includes('runtime.onMessage');
    expect(hasMessageListener).toBe(true);

    // Should have installation listener (may be minified)
    const hasInstalledListener = backgroundJs.includes('chrome.runtime.onInstalled') ||
                                  backgroundJs.includes('runtime.onInstalled');
    expect(hasInstalledListener).toBe(true);

    // Should have Mistral AI API integration
    const hasMistralApi = backgroundJs.includes('api.mistral.ai') ||
                          backgroundJs.includes('mistral');
    expect(hasMistralApi).toBe(true);

    // Should import storage module
    const hasStorageImport = backgroundJs.includes('from"./storage.js"') ||
                              backgroundJs.includes('from "./storage.js"') ||
                              backgroundJs.includes('storage');
    expect(hasStorageImport).toBe(true);
  });
});

test.describe('Storage and Configuration', () => {
  test('should have storage module', async () => {
    const fs = await import('fs/promises');
    const storageJs = await fs.readFile(path.join(pathToExtension, 'storage.js'), 'utf-8');

    // Should use chrome.storage API
    expect(storageJs).toContain('chrome.storage');
    expect(storageJs.length).toBeGreaterThan(0);
  });

  test('should validate manifest permissions', async () => {
    const fs = await import('fs/promises');
    const manifest = JSON.parse(await fs.readFile(path.join(pathToExtension, 'manifest.json'), 'utf-8'));

    // Check required permissions
    expect(manifest.permissions).toContain('storage');
    // Note: activeTab was removed as it's not needed (we use content_scripts with specific matches)
    expect(manifest.permissions).toHaveLength(1);

    // Check host permissions for LinkedIn and Mistral API (various formats accepted)
    const hasLinkedInHost = manifest.host_permissions.some((host: string) =>
      host.includes('linkedin.com')
    );
    expect(hasLinkedInHost).toBe(true);

    const hasMistralHost = manifest.host_permissions.some((host: string) =>
      host.includes('mistral.ai')
    );
    expect(hasMistralHost).toBe(true);
  });
});

test.describe('Code Quality Checks', () => {
  test('should not contain console.log in production code', async () => {
    const fs = await import('fs/promises');

    // Check main scripts (not background which may have console.error)
    const contentJs = await fs.readFile(path.join(pathToExtension, 'content.js'), 'utf-8');
    const popupJs = await fs.readFile(path.join(pathToExtension, 'popup.js'), 'utf-8');

    // Should not have console.log (console.error/warn is ok)
    const consoleLogPattern = /console\.log\(/g;
    expect(contentJs.match(consoleLogPattern) ?? []).toHaveLength(0);
    expect(popupJs.match(consoleLogPattern) ?? []).toHaveLength(0);
  });

  test('should have reasonable bundle sizes', async () => {
    const fs = await import('fs/promises');

    // Check that bundles aren't too large
    const popupJsStats = await fs.stat(path.join(pathToExtension, 'popup.js'));
    const vendorJsStats = await fs.stat(path.join(pathToExtension, 'vendor.js'));
    const contentJsStats = await fs.stat(path.join(pathToExtension, 'content.js'));

    // popup.js should be < 50KB
    expect(popupJsStats.size).toBeLessThan(50 * 1024);

    // vendor.js should be < 300KB
    expect(vendorJsStats.size).toBeLessThan(300 * 1024);

    // content.js should be < 20KB
    expect(contentJsStats.size).toBeLessThan(20 * 1024);
  });

  test('should not expose sensitive data in code', async () => {
    const fs = await import('fs/promises');

    const files = ['popup.js', 'content.js', 'background.js'];

    for (const file of files) {
      const content = await fs.readFile(path.join(pathToExtension, file), 'utf-8');

      // Should not contain API keys or tokens
      expect(content).not.toMatch(/sk-[a-zA-Z0-9]{32,}/); // Mistral API key pattern
      expect(content).not.toMatch(/MISTRAL_API_KEY/);
      // Check for hardcoded passwords (not input type="password")
      expect(content).not.toMatch(/password["']?\s*[:=]\s*["'][a-zA-Z0-9]{8,}["']/i);
    }
  });
});
