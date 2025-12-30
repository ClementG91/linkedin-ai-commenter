/**
 * Error handling utilities for the extension
 */

export interface AppError extends Error {
  code?: string;
  context?: Record<string, unknown>;
  timestamp: number;
}

export class StorageError extends Error implements AppError {
  code = 'STORAGE_ERROR';
  timestamp = Date.now();
  context?: Record<string, unknown>;

  constructor(message: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'StorageError';
    this.context = context;
  }
}

export class APIError extends Error implements AppError {
  code = 'API_ERROR';
  timestamp = Date.now();
  context?: Record<string, unknown>;

  constructor(message: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'APIError';
    this.context = context;
  }
}

export class ValidationError extends Error implements AppError {
  code = 'VALIDATION_ERROR';
  timestamp = Date.now();
  context?: Record<string, unknown>;

  constructor(message: string, context?: Record<string, unknown>) {
    super(message);
    this.name = 'ValidationError';
    this.context = context;
  }
}

/**
 * Creates a formatted error object
 */
export function createError(
  message: string,
  code?: string,
  context?: Record<string, unknown>
): AppError {
  const error = new Error(message) as AppError;
  error.code = code ?? 'UNKNOWN_ERROR';
  error.context = context;
  error.timestamp = Date.now();
  return error;
}

/**
 * Formats an error for logging
 */
export function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Une erreur inconnue est survenue';
}

/**
 * Logs an error with context
 */
export function logError(
  error: unknown,
  context?: {
    component?: string;
    action?: string;
    [key: string]: unknown;
  }
): void {
  const errorMessage = formatError(error);
  const errorContext: Record<string, unknown> = {
    message: errorMessage,
    timestamp: new Date().toISOString()
  };

  if (error instanceof Error) {
    errorContext.stack = error.stack;
  }

  if (error && typeof error === 'object' && 'code' in error) {
    errorContext.code = (error as AppError).code;
  }

  if (error && typeof error === 'object' && 'context' in error) {
    errorContext.errorContext = (error as AppError).context;
  }

  if (context) {
    Object.assign(errorContext, context);
  }

  console.error('[ErrorHandler]', errorContext);
}

/**
 * Checks if an error is a specific type
 */
export function isErrorType(error: unknown, code: string): boolean {
  return error instanceof Error &&
         typeof (error as AppError).code === 'string' &&
         (error as AppError).code === code;
}

/**
 * Removes control characters from a string to prevent JSON serialization issues
 * Control characters (0x00-0x1F, 0x7F-0x9F) can cause problems when sending
 * messages between extension components or when logging
 */
export function sanitizeControlCharacters(str: string): string {
  if (!str || typeof str !== 'string') {
    return '';
  }
  // Remove control characters, BOM, and other invisible characters
  // Using String.fromCharCode to avoid ESLint regex literal warnings
  const controlCharsPattern = new RegExp(
    `[${String.fromCharCode(0x00)}-${String.fromCharCode(0x1F)}${String.fromCharCode(0x7F)}-${String.fromCharCode(0x9F)}]`,
    'g'
  );
  return str.replace(controlCharsPattern, '');
}

/**
 * Gets user-friendly error message
 */
export function getUserFriendlyMessage(error: unknown, language: 'fr' | 'en' = 'fr'): string {
  if (isErrorType(error, 'STORAGE_ERROR')) {
    return language === 'fr'
      ? 'Erreur lors de l\'accès au stockage. Veuillez réessayer.'
      : 'Storage access error. Please try again.';
  }

  if (isErrorType(error, 'API_ERROR')) {
    return language === 'fr'
      ? 'Erreur lors de l\'appel à l\'API. Vérifiez votre connexion et votre clé API.'
      : 'API call error. Check your connection and API key.';
  }

  if (isErrorType(error, 'VALIDATION_ERROR')) {
    return language === 'fr'
      ? 'Données invalides. Veuillez vérifier vos saisies.'
      : 'Invalid data. Please check your inputs.';
  }

  return formatError(error);
}
