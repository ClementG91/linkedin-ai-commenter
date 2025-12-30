/**
 * Tests pour l'intégration Mistral AI
 */

import { describe, it, expect } from 'vitest';
import { buildPrompt } from '../src/services/mistral';
import { UserProfile, LinkedInPost } from '../src/types';

describe('mistral', () => {
  const mockPost: LinkedInPost = {
    content: 'Test post content',
    author: 'Test Author',
    authorTitle: 'Test Title',
    postType: 'advice'
  };

  const mockProfile: UserProfile = {
    identity: 'Test User',
    job: 'Developer',
    expertise: 'intermediate',
    goal: 'visibility',
    tone: 'professional',
    formality: 'vous',
    emojiUsage: 'light',
    wordsToAvoid: ['test'],
    favoriteExpressions: ['great'],
    language: 'fr',
    uiLanguage: 'fr'
  };

  describe('buildPrompt', () => {
    it('should build French prompt', () => {
      const prompt = buildPrompt(mockPost, mockProfile);
      expect(prompt).toContain('Test post content');
      expect(prompt).toContain('Test Author');
      expect(prompt).toContain('Developer');
      expect(prompt).toContain('Utiliser le vouvoiement');
    });

    it('should build English prompt', () => {
      const englishProfile = { ...mockProfile, language: 'en' };
      const prompt = buildPrompt(mockPost, englishProfile);
      expect(prompt).toContain('Test post content');
      expect(prompt).toContain('Use a formal, professional tone');
    });

    it('should include words to avoid', () => {
      const prompt = buildPrompt(mockPost, mockProfile);
      expect(prompt).toContain('test');
    });

    it('should include favorite expressions', () => {
      const prompt = buildPrompt(mockPost, mockProfile);
      expect(prompt).toContain('great');
    });

    it('should handle all expertise levels', () => {
      const beginnerProfile = { ...mockProfile, expertise: 'beginner' as const };
      const expertProfile = { ...mockProfile, expertise: 'expert' as const };

      const beginnerPrompt = buildPrompt(mockPost, beginnerProfile);
      const expertPrompt = buildPrompt(mockPost, expertProfile);

      expect(beginnerPrompt).toContain('Débutant');
      expect(expertPrompt).toContain('Expert');
    });

    it('should handle all tone types', () => {
      const tones = ['neutral', 'professional', 'direct', 'pedagogical', 'sarcastic'] as const;

      tones.forEach(tone => {
        const profile = { ...mockProfile, tone };
        const prompt = buildPrompt(mockPost, profile);
        expect(prompt).toBeDefined();
        expect(prompt.length).toBeGreaterThan(0);
      });
    });

    it('should handle all goal types', () => {
      const goals = ['visibility', 'authority', 'networking', 'leads'] as const;

      goals.forEach(goal => {
        const profile = { ...mockProfile, goal };
        const prompt = buildPrompt(mockPost, profile);
        expect(prompt).toBeDefined();
        expect(prompt.length).toBeGreaterThan(0);
      });
    });

    it('should handle all emoji usage levels', () => {
      const emojiLevels = ['never', 'light', 'normal'] as const;

      emojiLevels.forEach(emojiUsage => {
        const profile = { ...mockProfile, emojiUsage };
        const prompt = buildPrompt(mockPost, profile);
        expect(prompt).toBeDefined();
        expect(prompt.length).toBeGreaterThan(0);
      });
    });

    it('should use tutoiement when specified', () => {
      const tuProfile = { ...mockProfile, formality: 'tu' as const };
      const prompt = buildPrompt(mockPost, tuProfile);
      expect(prompt).toContain('Utiliser le tutoiement');
    });

    it('should handle empty words to avoid', () => {
      const profileNoWords = { ...mockProfile, wordsToAvoid: [] };
      const prompt = buildPrompt(mockPost, profileNoWords);
      expect(prompt).toBeDefined();
      expect(prompt.length).toBeGreaterThan(0);
    });

    it('should handle empty favorite expressions', () => {
      const profileNoExpressions = { ...mockProfile, favoriteExpressions: [] };
      const prompt = buildPrompt(mockPost, profileNoExpressions);
      expect(prompt).toBeDefined();
      expect(prompt.length).toBeGreaterThan(0);
    });

    it('should handle post without author', () => {
      const postNoAuthor = { ...mockPost, author: undefined };
      const prompt = buildPrompt(postNoAuthor, mockProfile);
      expect(prompt).toBeDefined();
      expect(prompt).not.toContain('Auteur :');
    });

    it('should handle post without author title', () => {
      const postNoTitle = { ...mockPost, authorTitle: undefined };
      const prompt = buildPrompt(postNoTitle, mockProfile);
      expect(prompt).toBeDefined();
      expect(prompt).not.toContain('Titre :');
    });

    it('should handle profile without job', () => {
      const profileNoJob = { ...mockProfile, job: '' };
      const prompt = buildPrompt(mockPost, profileNoJob);
      expect(prompt).toContain('Non spécifié');
    });

    it('should handle profile without identity', () => {
      const profileNoIdentity = { ...mockProfile, identity: '' };
      const prompt = buildPrompt(mockPost, profileNoIdentity);
      expect(prompt).toContain('Non spécifié');
    });
  });
});
