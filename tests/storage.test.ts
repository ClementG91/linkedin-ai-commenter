/**
 * Tests pour le service storage
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getUserProfile,
  saveUserProfile,
  resetUserProfile,
  getApiKey,
  saveApiKey,
  hasApiKey,
  removeApiKey,
  getAiModel,
  saveAiModel,
  exportAllData,
  deleteAllData
} from '../src/services/storage';
import { DEFAULT_USER_PROFILE } from '../src/types';

// Mock chrome.storage
const mockStorage: Record<string, unknown> = {};

global.chrome = {
  storage: {
    sync: {
      get: vi.fn((keys: string[], callback: (result: Record<string, unknown>) => void) => {
        const result: Record<string, unknown> = {};
        keys.forEach(key => {
          result[key] = mockStorage[key] ?? null;
        });
        callback(result);
      }),
      set: vi.fn((items: Record<string, unknown>, callback: () => void) => {
        Object.assign(mockStorage, items);
        callback();
      }),
      remove: vi.fn((keys: string[], callback: () => void) => {
        keys.forEach(key => {
          delete mockStorage[key];
        });
        callback();
      }),
      clear: vi.fn((callback: () => void) => {
        Object.keys(mockStorage).forEach(key => {
          delete mockStorage[key];
        });
        callback();
      })
    }
  },
  runtime: {
    lastError: undefined
  }
} as unknown as typeof chrome;

describe('storage', () => {
  beforeEach(() => {
    // Clear mock storage
    Object.keys(mockStorage).forEach(key => {
      delete mockStorage[key];
    });
  });

  describe('getUserProfile', () => {
    it('should return default profile when no profile exists', async () => {
      const profile = await getUserProfile();
      expect(profile).toEqual(DEFAULT_USER_PROFILE);
    });

    it('should return saved profile', async () => {
      const testProfile = {
        ...DEFAULT_USER_PROFILE,
        identity: 'Test User',
        job: 'Developer'
      };
      await saveUserProfile(testProfile);
      const profile = await getUserProfile();
      expect(profile.identity).toBe('Test User');
      expect(profile.job).toBe('Developer');
    });
  });

  describe('saveUserProfile', () => {
    it('should save profile correctly', async () => {
      const testProfile = {
        ...DEFAULT_USER_PROFILE,
        identity: 'Test User'
      };
      await saveUserProfile(testProfile);
      const profile = await getUserProfile();
      expect(profile.identity).toBe('Test User');
    });
  });

  describe('resetUserProfile', () => {
    it('should reset profile to default', async () => {
      const testProfile = {
        ...DEFAULT_USER_PROFILE,
        identity: 'Test User'
      };
      await saveUserProfile(testProfile);
      await resetUserProfile();
      const profile = await getUserProfile();
      expect(profile).toEqual(DEFAULT_USER_PROFILE);
    });
  });

  describe('API Key', () => {
    it('should save and retrieve API key', async () => {
      const testKey = 'test-api-key';
      await saveApiKey(testKey);
      const key = await getApiKey();
      expect(key).toBe(testKey);
    });

    it('should return null when no API key exists', async () => {
      const key = await getApiKey();
      expect(key).toBeNull();
    });

    it('should check if API key exists', async () => {
      expect(await hasApiKey()).toBe(false);
      await saveApiKey('test-key');
      expect(await hasApiKey()).toBe(true);
    });

    it('should remove API key', async () => {
      await saveApiKey('test-key');
      expect(await hasApiKey()).toBe(true);
      await removeApiKey();
      expect(await hasApiKey()).toBe(false);
    });
  });

  describe('AI Model', () => {
    it('should return default model when no model exists', async () => {
      const model = await getAiModel();
      expect(model).toBe('mistral-small-latest');
    });

    it('should save and retrieve model', async () => {
      const testModel = 'mistral-medium-latest';
      await saveAiModel(testModel);
      const model = await getAiModel();
      expect(model).toBe(testModel);
    });

    it('should migrate old model names', async () => {
      // Simuler un ancien modèle
      mockStorage.mistralModel = 'mistral-tiny';
      const model = await getAiModel();
      expect(model).toBe('mistral-small-latest');
    });
  });

  describe('exportAllData', () => {
    it('should export all data', async () => {
      const testProfile = {
        ...DEFAULT_USER_PROFILE,
        identity: 'Test User'
      };
      await saveUserProfile(testProfile);
      await saveApiKey('test-key');

      const data = await exportAllData();
      expect(data.profile.identity).toBe('Test User');
      expect(data.hasApiKey).toBe(true);
    });
  });

  describe('deleteAllData', () => {
    it('should delete all data', async () => {
      await saveUserProfile({
        ...DEFAULT_USER_PROFILE,
        identity: 'Test User'
      });
      await saveApiKey('test-key');

      await deleteAllData();

      const profile = await getUserProfile();
      expect(profile).toEqual(DEFAULT_USER_PROFILE);
      expect(await hasApiKey()).toBe(false);
    });
  });
});
