/**
 * Tests pour le gestionnaire d'erreurs
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  StorageError,
  APIError,
  ValidationError,
  createError,
  formatError,
  logError,
  isErrorType,
  getUserFriendlyMessage
} from '../src/utils/errorHandler';

describe('errorHandler', () => {
  describe('StorageError', () => {
    it('should create StorageError with message', () => {
      const error = new StorageError('Storage failed');
      expect(error.message).toBe('Storage failed');
      expect(error.name).toBe('StorageError');
      expect(error.code).toBe('STORAGE_ERROR');
      expect(error.timestamp).toBeGreaterThan(0);
    });

    it('should create StorageError with context', () => {
      const context = { key: 'userProfile', operation: 'save' };
      const error = new StorageError('Storage failed', context);
      expect(error.context).toEqual(context);
    });
  });

  describe('APIError', () => {
    it('should create APIError with message', () => {
      const error = new APIError('API call failed');
      expect(error.message).toBe('API call failed');
      expect(error.name).toBe('APIError');
      expect(error.code).toBe('API_ERROR');
      expect(error.timestamp).toBeGreaterThan(0);
    });

    it('should create APIError with context', () => {
      const context = { endpoint: '/api/comments', status: 500 };
      const error = new APIError('API call failed', context);
      expect(error.context).toEqual(context);
    });
  });

  describe('ValidationError', () => {
    it('should create ValidationError with message', () => {
      const error = new ValidationError('Invalid input');
      expect(error.message).toBe('Invalid input');
      expect(error.name).toBe('ValidationError');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.timestamp).toBeGreaterThan(0);
    });

    it('should create ValidationError with context', () => {
      const context = { field: 'email', value: 'invalid' };
      const error = new ValidationError('Invalid input', context);
      expect(error.context).toEqual(context);
    });
  });

  describe('createError', () => {
    it('should create error with message only', () => {
      const error = createError('Test error');
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('UNKNOWN_ERROR');
      expect(error.timestamp).toBeGreaterThan(0);
    });

    it('should create error with custom code', () => {
      const error = createError('Test error', 'CUSTOM_CODE');
      expect(error.code).toBe('CUSTOM_CODE');
    });

    it('should create error with context', () => {
      const context = { detail: 'Extra info' };
      const error = createError('Test error', 'TEST_ERROR', context);
      expect(error.context).toEqual(context);
    });
  });

  describe('formatError', () => {
    it('should format Error instance', () => {
      const error = new Error('Test error message');
      expect(formatError(error)).toBe('Test error message');
    });

    it('should format string error', () => {
      expect(formatError('String error')).toBe('String error');
    });

    it('should handle unknown error types', () => {
      expect(formatError({ unknown: 'object' })).toBe('Une erreur inconnue est survenue');
      expect(formatError(null)).toBe('Une erreur inconnue est survenue');
      expect(formatError(undefined)).toBe('Une erreur inconnue est survenue');
    });
  });

  describe('logError', () => {
    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {
        // Mock implementation
      });
    });

    it('should log Error instance', () => {
      const error = new Error('Test error');
      logError(error);
      expect(console.error).toHaveBeenCalled();
    });

    it('should log error with context', () => {
      const error = new Error('Test error');
      const context = { component: 'TestComponent', action: 'testAction' };
      logError(error, context);
      expect(console.error).toHaveBeenCalled();
    });

    it('should log AppError with code', () => {
      const error = new StorageError('Storage failed');
      logError(error);
      expect(console.error).toHaveBeenCalled();
    });

    it('should log string error', () => {
      logError('String error');
      expect(console.error).toHaveBeenCalled();
    });

    it('should log unknown error type', () => {
      logError({ unknown: 'error' });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('isErrorType', () => {
    it('should identify StorageError', () => {
      const error = new StorageError('Test');
      expect(isErrorType(error, 'STORAGE_ERROR')).toBe(true);
      expect(isErrorType(error, 'API_ERROR')).toBe(false);
    });

    it('should identify APIError', () => {
      const error = new APIError('Test');
      expect(isErrorType(error, 'API_ERROR')).toBe(true);
      expect(isErrorType(error, 'STORAGE_ERROR')).toBe(false);
    });

    it('should identify ValidationError', () => {
      const error = new ValidationError('Test');
      expect(isErrorType(error, 'VALIDATION_ERROR')).toBe(true);
      expect(isErrorType(error, 'API_ERROR')).toBe(false);
    });

    it('should handle regular Error', () => {
      const error = new Error('Test');
      expect(isErrorType(error, 'STORAGE_ERROR')).toBe(false);
    });

    it('should handle non-Error values', () => {
      expect(isErrorType('string', 'STORAGE_ERROR')).toBe(false);
      expect(isErrorType(null, 'STORAGE_ERROR')).toBe(false);
      expect(isErrorType({}, 'STORAGE_ERROR')).toBe(false);
    });
  });

  describe('getUserFriendlyMessage', () => {
    it('should return French message for StorageError', () => {
      const error = new StorageError('Test');
      const message = getUserFriendlyMessage(error, 'fr');
      expect(message).toContain('stockage');
    });

    it('should return English message for StorageError', () => {
      const error = new StorageError('Test');
      const message = getUserFriendlyMessage(error, 'en');
      expect(message).toContain('Storage');
    });

    it('should return French message for APIError', () => {
      const error = new APIError('Test');
      const message = getUserFriendlyMessage(error, 'fr');
      expect(message).toContain('API');
    });

    it('should return English message for APIError', () => {
      const error = new APIError('Test');
      const message = getUserFriendlyMessage(error, 'en');
      expect(message).toContain('API');
    });

    it('should return French message for ValidationError', () => {
      const error = new ValidationError('Test');
      const message = getUserFriendlyMessage(error, 'fr');
      expect(message).toContain('invalide');
    });

    it('should return English message for ValidationError', () => {
      const error = new ValidationError('Test');
      const message = getUserFriendlyMessage(error, 'en');
      expect(message).toContain('Invalid');
    });

    it('should format regular errors', () => {
      const error = new Error('Custom error message');
      const message = getUserFriendlyMessage(error, 'fr');
      expect(message).toBe('Custom error message');
    });

    it('should default to French language', () => {
      const error = new StorageError('Test');
      const message = getUserFriendlyMessage(error);
      expect(message).toContain('stockage');
    });
  });
});
