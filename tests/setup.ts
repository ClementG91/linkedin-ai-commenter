/**
 * Configuration globale pour les tests
 */

import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

// Mock storage for tests
const mockStorage: Record<string, unknown> = {};

// Mock chrome API
// Type assertion needed for global chrome mock in test environment
(global as unknown as { chrome: typeof chrome }).chrome = {
  storage: {
    sync: {
      get: vi.fn((keys: string | string[], callback: (result: Record<string, unknown>) => void) => {
        const keysArray = Array.isArray(keys) ? keys : [keys];
        const result: Record<string, unknown> = {};
        for (const key of keysArray) {
          if (key in mockStorage) {
            result[key] = mockStorage[key];
          }
        }
        callback(result);
      }),
      set: vi.fn((items: Record<string, unknown>, callback?: () => void) => {
        Object.assign(mockStorage, items);
        if (callback) {
          callback();
        }
      }),
      remove: vi.fn((keys: string | string[], callback?: () => void) => {
        const keysArray = Array.isArray(keys) ? keys : [keys];
        for (const key of keysArray) {
          delete mockStorage[key];
        }
        if (callback) {
          callback();
        }
      }),
      clear: vi.fn((callback?: () => void) => {
        Object.keys(mockStorage).forEach(key => {
          delete mockStorage[key];
        });
        if (callback) {
          callback();
        }
      })
    }
  },
  runtime: {
    sendMessage: vi.fn(),
    id: 'test-extension-id',
    lastError: undefined
  },
  i18n: {
    getMessage: vi.fn((messageName: string, substitutions?: string | string[]) => {
      // Mock i18n messages for tests - return the key with a test prefix
      // This allows tests to verify the correct message keys are being used
      const mockMessages: Record<string, string> = {
        // Common
        'common_save': 'Save',
        'common_saving': 'Saving...',
        'common_saved': 'Saved',
        'common_cancel': 'Cancel',
        'common_close': 'Close',
        'common_copy': 'Copy',
        'common_edit': 'Edit',
        'common_retry': 'Retry',
        'common_loading': 'Loading...',
        'common_error': 'Error',
        'common_errorDescription': 'The application encountered an unexpected error.',
        'common_reload': 'Reload',
        // Profile
        'profile_language': 'Interface language',
        'profile_languageFr': '🇫🇷 Français',
        'profile_languageEn': '🇬🇧 English',
        // Popup
        'popup_home': 'Home',
        'popup_profile': 'My Style',
        'popup_api': 'API',
        'popup_data': 'Data',
        'popup_welcome': 'Welcome to LinkedIn AI Commenter',
        'popup_welcomeDescription': 'Generate relevant and personalized LinkedIn comments with Mistral AI.',
        'popup_apiKey': 'Mistral API Key',
        'popup_apiKeyPlaceholder': 'Your API key...',
        'popup_apiKeyHint': 'Get your key at console.mistral.ai',
        'popup_model': 'AI Model',
        'popup_modelHint': 'Choose the Mistral model to use',
        'popup_saveApi': 'Save',
        'popup_exportData': 'Export my data',
        'popup_deleteData': 'Delete all my data',
        'popup_deleteConfirm': 'Are you sure you want to delete all your data?',
        'popup_configureApi': 'Configure your Mistral API key',
        'popup_configureProfile': 'Customize your comment style',
        'popup_modelSmallDescription': 'Balanced and fast model',
        'popup_modelMediumDescription': 'Superior quality model',
        'popup_modelLargeDescription': 'Best available quality',
        'popup_dataDescription': 'All your data is stored locally',
        // Content
        'content_generateButton': 'Generate comments',
        'content_suggestionsTitle': '💬 Comment suggestions',
        'content_loading': 'Generating...',
        'content_error': 'Error',
        'content_errorExtensionReloaded': 'The extension has been reloaded',
        'content_errorApiKey': 'Invalid API key',
        'content_errorModel': 'Invalid AI model',
        'content_disclaimer': '⚠️ Comment not automatically published',
        'content_commentShort': '⚡ Short',
        'content_commentEngaging': '💬 Engaging',
        'content_commentExpert': '🎯 Expert',
        'content_copied': 'Copied!'
      };

      let message = mockMessages[messageName] || messageName;

      // Handle substitutions
      if (substitutions) {
        const subs = Array.isArray(substitutions) ? substitutions : [substitutions];
        subs.forEach((sub, index) => {
          message = message.replace(`$${index + 1}`, sub).replace(`$${String.fromCharCode(36)}${index + 1}${String.fromCharCode(36)}`, sub);
        });
      }

      return message;
    }),
    getUILanguage: vi.fn(() => 'en'),
    getAcceptLanguages: vi.fn((callback: (languages: string[]) => void) => {
      callback(['en', 'fr']);
    }),
    detectLanguage: vi.fn()
  }
} as unknown as typeof chrome;

// Mock localStorage
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn()
  },
  writable: true
});
