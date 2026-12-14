import {
  ApiHealthStatus,
  ClaimAnalysisResult,
  MedicalReportAnalysisResult,
  NutritionGuidanceResult,
  NutritionPreferencesInput,
  WomensWellnessResult,
} from '../types/medibridge';

export interface AssistantApiResponse {
  answer: string;
  keyPoints: string[];
  followUpQuestions: string[];
  doctorQuestions: string[];
  emergencyNotice: string | null;
}

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(message: string, code = 'API_ERROR', status = 500) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
  }
}

async function handleJsonResponse<T>(res: Response): Promise<T> {
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    throw new ApiClientError('Could not read server response.', 'INVALID_RESPONSE', res.status);
  }

  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : 'Request could not be completed.';
    const code = typeof data.code === 'string' && data.code ? data.code : 'API_ERROR';
    throw new ApiClientError(message, code, res.status);
  }

  return data as T;
}

function ensureOnline() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiClientError(
      'You appear to be offline. Online AI features are temporarily unavailable until internet connectivity returns.',
      'OFFLINE',
      0
    );
  }
}

export async function fetchApiHealth(): Promise<ApiHealthStatus> {
  const res = await fetch('/api/health');
  return handleJsonResponse<ApiHealthStatus>(res);
}

export async function callHealthAssistant(
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  message: string
): Promise<AssistantApiResponse> {
  ensureOnline();
  const res = await fetch('/api/ai/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ history, message }),
  });
  const data = await handleJsonResponse<{ result: AssistantApiResponse }>(res);
  return data.result;
}

export async function callClaimChecker(
  claim: string,
  sourcePlatform?: string
): Promise<ClaimAnalysisResult> {
  ensureOnline();
  const res = await fetch('/api/ai/claim-check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ claim, sourcePlatform }),
  });
  const data = await handleJsonResponse<{ result: ClaimAnalysisResult }>(res);
  return data.result;
}

export async function callNutritionGuidance(
  prefs: Partial<NutritionPreferencesInput>
): Promise<NutritionGuidanceResult> {
  ensureOnline();
  const res = await fetch('/api/ai/nutrition', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prefs),
  });
  const data = await handleJsonResponse<{ result: NutritionGuidanceResult }>(res);
  return data.result;
}

export async function callWomensWellnessQA(
  topic: string,
  question: string
): Promise<WomensWellnessResult> {
  ensureOnline();
  const res = await fetch('/api/ai/womens-wellness', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, question }),
  });
  const data = await handleJsonResponse<{ result: WomensWellnessResult }>(res);
  return data.result;
}

export async function callReportCompanion(file: File): Promise<{
  result: MedicalReportAnalysisResult;
  pageCount: number;
  characterCount: number;
}> {
  ensureOnline();
  const formData = new FormData();
  formData.append('report', file);

  const res = await fetch('/api/ai/report-companion', {
    method: 'POST',
    body: formData,
  });
  return handleJsonResponse<{
    result: MedicalReportAnalysisResult;
    pageCount: number;
    characterCount: number;
  }>(res);
}

// Optional MySQL persistence helpers (active when local MySQL is configured in .env)
export async function fetchMysqlState(): Promise<Record<string, unknown>> {
  const res = await fetch('/api/data/state');
  return handleJsonResponse<Record<string, unknown>>(res);
}

export function postMysqlJson(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) {
  return fetch(`/api/data${path}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch(() => {
    // Keep local UI responsive if local DB connection hiccups
  });
}
