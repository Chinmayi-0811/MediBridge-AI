import { GoogleGenAI } from '@google/genai';

/**
 * Strictly free-tier eligible model.
 * Never silently switch to paid-tier models (e.g., gemini-4-neon, gemini-4-carbon, gemini-4-argon).
 */
export const FREE_GEMINI_MODEL = 'gemini-4-hydrogen';

export const QUOTA_EXHAUSTED_MESSAGE =
  'The free AI usage limit has been reached. MediBridge AI will resume when free access becomes available. No payment is required.';

export const API_NOT_CONFIGURED_MESSAGE =
  'The AI service is not configured yet. Please set GEMINI_API_KEY in the server environment to enable live AI education features.';

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | undefined;

// Server-side in-memory circuit breaker when free quota is exhausted so we do not repeatedly retry.
let quotaExhaustedUntil = 0;

export function isQuotaBlocked(): boolean {
  return Date.now() < quotaExhaustedUntil;
}

export function markQuotaExhausted(cooldownMs = 5 * 60 * 1000): void {
  quotaExhaustedUntil = Date.now() + cooldownMs;
}

export function isApiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export function getGeminiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError('API_NOT_CONFIGURED', API_NOT_CONFIGURED_MESSAGE, 503);
  }

  if (!cachedClient || cachedKey !== key) {
    cachedClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedKey = key;
  }

  return cachedClient;
}

export type GeminiErrorCode =
  | 'API_NOT_CONFIGURED'
  | 'QUOTA_EXHAUSTED'
  | 'MODEL_UNAVAILABLE'
  | 'INVALID_RESPONSE'
  | 'NETWORK_ERROR'
  | 'UPSTREAM_ERROR';

export class GeminiServiceError extends Error {
  public readonly code: GeminiErrorCode;
  public readonly statusCode: number;

  constructor(code: GeminiErrorCode, message: string, statusCode = 500) {
    super(message);
    this.name = 'GeminiServiceError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function classifyGeminiError(err: unknown): GeminiServiceError {
  if (err instanceof GeminiServiceError) {
    return err;
  }

  const rawMsg =
    err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unexpected AI service error';
  const lower = rawMsg.toLowerCase();

  // Check quota / rate limit errors (429 / RESOURCE_EXHAUSTED)
  const status = (err as { status?: number; code?: number })?.status;
  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('429')
  ) {
    markQuotaExhausted();
    return new GeminiServiceError('QUOTA_EXHAUSTED', QUOTA_EXHAUSTED_MESSAGE, 429);
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key')
  ) {
    return new GeminiServiceError(
      'API_NOT_CONFIGURED',
      'The configured Gemini API key could not be verified. Check server environment configuration without exposing keys in client code.',
      503
    );
  }

  if (
    status === 404 ||
    lower.includes('not_found') ||
    lower.includes('model not found') ||
    lower.includes('is not supported')
  ) {
    return new GeminiServiceError(
      'MODEL_UNAVAILABLE',
      `The free-tier model (${FREE_GEMINI_MODEL}) is currently unavailable. MediBridge AI will not switch to a paid model.`,
      503
    );
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused') ||
    lower.includes('network') ||
    lower.includes('etimedout')
  ) {
    return new GeminiServiceError(
      'NETWORK_ERROR',
      'Online AI features are temporarily unavailable because the AI service could not be reached. Please check your internet connection.',
      503
    );
  }

  return new GeminiServiceError(
    'UPSTREAM_ERROR',
    'The AI educational assistant encountered an issue generating a response. Please try again shortly.',
    502
  );
}
