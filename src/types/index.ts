// Types for user profile and configuration
export interface UserProfile {
  identity: string;           // Who I am
  job: string;                // My job / positioning
  expertise: 'beginner' | 'intermediate' | 'expert';
  goal: 'visibility' | 'authority' | 'networking' | 'leads';
  tone: 'neutral' | 'professional' | 'direct' | 'pedagogical' | 'sarcastic';
  formality: 'tu' | 'vous';
  emojiUsage: 'never' | 'light' | 'normal';
  wordsToAvoid: string[];
  favoriteExpressions: string[];
  language: 'fr' | 'en';      // Language for generated comments
  uiLanguage: 'fr' | 'en';    // Language for the interface
}

// Default configuration
export const DEFAULT_USER_PROFILE: UserProfile = {
  identity: '',
  job: '',
  expertise: 'intermediate',
  goal: 'visibility',
  tone: 'professional',
  formality: 'vous',
  emojiUsage: 'light',
  wordsToAvoid: [],
  favoriteExpressions: [],
  language: 'fr',
  uiLanguage: 'fr'
};

// Types for LinkedIn posts
export interface LinkedInPost {
  content: string;
  author?: string;
  authorTitle?: string;
  postType?: 'story' | 'advice' | 'announcement' | 'debate' | 'question' | 'other';
  postId?: string;
}

// Types for generated comments
export interface GeneratedComment {
  id: string;
  text: string;
  type: 'short' | 'engaging' | 'expert';
  copied: boolean;
}

// Messages between content script and background
export type MessageType =
  | { type: 'GENERATE_COMMENTS'; payload: { post: LinkedInPost } }
  | { type: 'COMMENTS_GENERATED'; payload: { comments: GeneratedComment[] } }
  | { type: 'GENERATION_ERROR'; payload: { error: string } }
  | { type: 'GET_PROFILE'; payload?: undefined }
  | { type: 'PROFILE_DATA'; payload: { profile: UserProfile } }
  | { type: 'SAVE_PROFILE'; payload: { profile: UserProfile } }
  | { type: 'CHECK_API_KEY'; payload?: undefined }
  | { type: 'API_KEY_STATUS'; payload: { hasKey: boolean } };

// UI state
export interface UIState {
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  comments: GeneratedComment[];
  currentPost: LinkedInPost | null;
}

// API configuration
export interface APIConfig {
  mistralApiKey: string;
  model: string;
  maxTokens: number;
}

export const DEFAULT_API_CONFIG: Partial<APIConfig> = {
  model: 'mistral-small-latest',
  maxTokens: 1024
};
