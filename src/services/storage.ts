import { UserProfile, DEFAULT_USER_PROFILE } from '../types';

const STORAGE_KEYS = {
  USER_PROFILE: 'userProfile',
  API_KEY: 'mistralApiKey',
  AI_MODEL: 'mistralModel',
  SETTINGS: 'settings'
} as const;

// Wrapper for chrome.storage with localStorage fallback for dev
const storage = {
  get<T>(key: string): Promise<T | null> {
    return new Promise(resolve => {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        chrome.storage.sync.get([key], result => {
          resolve((result[key] as T | undefined) ?? null);
        });
      } else {
        // Fallback for dev
        const item = localStorage.getItem(key);
        resolve(item ? (JSON.parse(item) as T) : null);
      }
    });
  },

  set<T>(key: string, value: T): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        chrome.storage.sync.set({ [key]: value }, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve();
          }
        });
      } else {
        // Fallback for dev
        localStorage.setItem(key, JSON.stringify(value));
        resolve();
      }
    });
  },

  remove(key: string): Promise<void> {
    return new Promise(resolve => {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        chrome.storage.sync.remove([key], resolve);
      } else {
        localStorage.removeItem(key);
        resolve();
      }
    });
  },

  clear(): Promise<void> {
    return new Promise(resolve => {
      if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
        chrome.storage.sync.clear(resolve);
      } else {
        localStorage.clear();
        resolve();
      }
    });
  }
};

// API Profile
export async function getUserProfile(): Promise<UserProfile> {
  const profile = await storage.get<UserProfile>(STORAGE_KEYS.USER_PROFILE);
  return profile ? { ...DEFAULT_USER_PROFILE, ...profile } : DEFAULT_USER_PROFILE;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await storage.set(STORAGE_KEYS.USER_PROFILE, profile);
}

export async function resetUserProfile(): Promise<void> {
  await storage.set(STORAGE_KEYS.USER_PROFILE, DEFAULT_USER_PROFILE);
}

// API Key
export async function getApiKey(): Promise<string | null> {
  const result = await storage.get<string>(STORAGE_KEYS.API_KEY);
  return result;
}

export async function saveApiKey(apiKey: string): Promise<void> {
  await storage.set(STORAGE_KEYS.API_KEY, apiKey);
}

export async function hasApiKey(): Promise<boolean> {
  const key = await getApiKey();
  return key !== null && key.length > 0;
}

export async function removeApiKey(): Promise<void> {
  await storage.remove(STORAGE_KEYS.API_KEY);
}

// AI Model
async function saveAiModel(model: string): Promise<void> {
  await storage.set(STORAGE_KEYS.AI_MODEL, model);
}

export async function getAiModel(): Promise<string> {
  const model = await storage.get<string>(STORAGE_KEYS.AI_MODEL);

  // Migration from old model names to new ones
  const modelMigrations: Record<string, string> = {
    'mistral-tiny': 'mistral-small-latest',
    'mistral-small-3-2': 'mistral-small-latest',
    'mistral-medium-3-1': 'mistral-medium-latest',
    'mistral-large-3': 'mistral-large-latest',
    'mistral-small': 'mistral-small-latest',
    'mistral-medium': 'mistral-medium-latest',
    'mistral-large': 'mistral-large-latest',
    'ministral-3-3b': 'mistral-small-latest',
    'ministral-3-8b': 'mistral-small-latest',
    'ministral-3-14b': 'mistral-small-latest'
  };

  if (model && modelMigrations[model]) {
    // Automatically migrate to new name
    const newModel = modelMigrations[model];
    await saveAiModel(newModel);
    return newModel;
  }

  return model ?? 'mistral-small-latest';
}

export { saveAiModel };

// Export all data (GDPR)
export async function exportAllData(): Promise<{
  profile: UserProfile;
  hasApiKey: boolean;
}> {
  const profile = await getUserProfile();
  const apiKeyExists = await hasApiKey();

  return {
    profile,
    hasApiKey: apiKeyExists
  };
}

// Delete all data (GDPR)
export async function deleteAllData(): Promise<void> {
  await storage.clear();
}

export { storage };
