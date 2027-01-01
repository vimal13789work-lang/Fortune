import type {
  DreamEntry,
  EngineManifest,
  GeminiKeyInfo,
  HealthStatus,
  Language,
  LibrarySummary,
  PublicUser,
  ReadingDepth,
  ReadingHistoryRow,
  StructuredReport,
  TarotCard,
} from '../types';
import { standaloneRuntime } from './standaloneRuntime';

const rawApiBase = String((import.meta as any).env?.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = rawApiBase.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export type BackendMode = 'unknown' | 'express' | 'standalone';

let backendMode: BackendMode = 'unknown';
let modeProbePromise: Promise<'express' | 'standalone'> | null = null;

export function getBackendMode(): BackendMode {
  return backendMode;
}

export async function readJsonResponse<T>(res: Response, url: string): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const text = await res.text();
  const trimmed = text.trim();

  const looksLikeHtml =
    contentType.includes('text/html') ||
    trimmed.toLowerCase().startsWith('<!doctype') ||
    trimmed.toLowerCase().startsWith('<html');

  if (looksLikeHtml) {
    throw new Error(
      `Backend API "${url}" returned HTML instead of JSON (HTTP ${res.status}). Running in standalone browser mode.`
    );
  }

  let data: any = null;
  if (trimmed) {
    try {
      data = JSON.parse(trimmed);
    } catch {
      throw new Error(
        res.ok
          ? `Backend API "${url}" returned invalid JSON.`
          : `Request to "${url}" failed with HTTP ${res.status}.`
      );
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with HTTP ${res.status}`);
  }
  return data as T;
}

/**
 * Probes /api/health once.
 * - If Express backend responds with real JSON health payload -> 'express' mode (SQLite + server encryption + pdfkit).
 * - If static host returns HTML (index.html), 404, or network error -> 'standalone' browser mode (zero errors!).
 */
export async function detectBackendMode(): Promise<'express' | 'standalone'> {
  if (backendMode === 'express' || backendMode === 'standalone') {
    return backendMode;
  }
  if (modeProbePromise) return modeProbePromise;

  modeProbePromise = (async () => {
    // Allow tests or Node imports without window to stay unaffected
    if (typeof window === 'undefined') {
      backendMode = 'express';
      return 'express';
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const res = await fetch(apiUrl('/api/health'), {
        credentials: 'include',
        signal: controller.signal,
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ct.includes('application/json')) {
        const body = await res.json();
        if (body && typeof body.activeEngines === 'number') {
          backendMode = 'express';
          return 'express';
        }
      }
    } catch {
      // Static hosting or no backend running -> seamlessly activate standalone browser mode
    } finally {
      clearTimeout(timer);
    }
    backendMode = 'standalone';
    return 'standalone';
  })();

  return modeProbePromise;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const fullUrl = apiUrl(url);
  const res = await fetch(fullUrl, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  return readJsonResponse<T>(res, url);
}

async function callBackendOrStandalone<T>(
  expressFn: () => Promise<T>,
  standaloneFn: () => T | Promise<T>
): Promise<T> {
  const mode = await detectBackendMode();
  if (mode === 'express') {
    return expressFn();
  }
  return standaloneFn();
}

export const api = {
  detectBackendMode,
  getBackendMode,

  health: () =>
    callBackendOrStandalone<HealthStatus>(
      () => requestJson<HealthStatus>('/api/health'),
      () => standaloneRuntime.health()
    ),

  me: () =>
    callBackendOrStandalone<{ user: PublicUser | null }>(
      () => requestJson<{ user: PublicUser | null }>('/api/auth/me'),
      () => standaloneRuntime.me()
    ),

  register: (payload: { email: string; name: string; password: string; language?: Language }) =>
    callBackendOrStandalone<{ user: PublicUser }>(
      () => requestJson<{ user: PublicUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
      () => standaloneRuntime.register(payload)
    ),

  login: (payload: { email: string; password: string }) =>
    callBackendOrStandalone<{ user: PublicUser }>(
      () => requestJson<{ user: PublicUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
      () => standaloneRuntime.login(payload)
    ),

  logout: () =>
    callBackendOrStandalone<{ ok: boolean }>(
      () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
      () => standaloneRuntime.logout()
    ),

  updateProfile: (
    payload: Partial<Pick<PublicUser, 'name' | 'language' | 'theme' | 'storeImagesConsent' | 'modelTrainingConsent'>>
  ) =>
    callBackendOrStandalone<{ user: PublicUser }>(
      () => requestJson<{ user: PublicUser }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
      () => standaloneRuntime.updateProfile(payload)
    ),

  getGeminiKeyStatus: () =>
    callBackendOrStandalone<GeminiKeyInfo>(
      () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key'),
      () => standaloneRuntime.getGeminiKeyStatus()
    ),

  saveGeminiKey: (apiKey: string) =>
    callBackendOrStandalone<GeminiKeyInfo>(
      () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key', { method: 'PUT', body: JSON.stringify({ apiKey }) }),
      () => standaloneRuntime.saveGeminiKey(apiKey)
    ),

  testGeminiKey: () =>
    callBackendOrStandalone<GeminiKeyInfo>(
      () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key/test', { method: 'POST' }),
      () => standaloneRuntime.testGeminiKey()
    ),

  removeGeminiKey: () =>
    callBackendOrStandalone<GeminiKeyInfo>(
      () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key', { method: 'DELETE' }),
      () => standaloneRuntime.removeGeminiKey()
    ),

  deleteAccount: () =>
    callBackendOrStandalone<{ ok: boolean }>(
      () => requestJson<{ ok: boolean }>('/api/auth/me', { method: 'DELETE' }),
      () => standaloneRuntime.deleteAccount()
    ),

  engines: () =>
    callBackendOrStandalone<{ engines: EngineManifest[] }>(
      () => requestJson<{ engines: EngineManifest[] }>('/api/engines'),
      () => standaloneRuntime.engines()
    ),

  engineDetail: (id: string) =>
    callBackendOrStandalone(
      () =>
        requestJson<{
          engine: EngineManifest;
          methodology: string | null;
          systemInstructionsPreview: string | null;
          sources: any[];
        }>(`/api/engines/${encodeURIComponent(id)}`),
      () => standaloneRuntime.engineDetail(id)
    ),

  engineKnowledge: (id: string, q: string) =>
    callBackendOrStandalone(
      () =>
        requestJson<{ engineId: string; version: string; retrieval: any }>(
          `/api/engines/${encodeURIComponent(id)}/knowledge?q=${encodeURIComponent(q)}`
        ),
      () => standaloneRuntime.engineKnowledge(id, q)
    ),

  tarotMeta: () =>
    callBackendOrStandalone<{ deck: TarotCard[]; spreads: Record<string, any> }>(
      () => requestJson<{ deck: TarotCard[]; spreads: Record<string, any> }>('/api/engines/meta/tarot-deck'),
      () => standaloneRuntime.tarotMeta()
    ),

  ramalMeta: () =>
    callBackendOrStandalone(
      () =>
        requestJson<{
          figures: Array<{ pattern: string; name: string; nameHi: string; theme: string; themeHi: string }>;
        }>('/api/engines/meta/ramal-figures'),
      () => standaloneRuntime.ramalMeta()
    ),

  runReading: (
    engineId: string,
    payload: {
      language: Language;
      depth: ReadingDepth;
      question?: string;
      data: Record<string, any>;
      images?: Array<{
        mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
        dataBase64: string;
        angleLabel?: string;
        qualityScore?: number;
        qualityWarnings?: string[];
        fileName?: string;
      }>;
      saveReading?: boolean;
    }
  ) =>
    callBackendOrStandalone<{ readingId: string; savedToHistory: boolean; report: StructuredReport }>(
      () =>
        requestJson<{ readingId: string; savedToHistory: boolean; report: StructuredReport }>(
          `/api/engines/${encodeURIComponent(engineId)}/read`,
          { method: 'POST', body: JSON.stringify(payload) }
        ),
      () => standaloneRuntime.runReading(engineId, payload)
    ),

  libraries: () =>
    callBackendOrStandalone<{ libraries: LibrarySummary[] }>(
      () => requestJson<{ libraries: LibrarySummary[] }>('/api/libraries'),
      () => standaloneRuntime.libraries()
    ),

  readings: (params?: { engineId?: string; saved?: boolean }) =>
    callBackendOrStandalone<{ readings: ReadingHistoryRow[] }>(
      () => {
        const sp = new URLSearchParams();
        if (params?.engineId) sp.set('engineId', params.engineId);
        if (params?.saved) sp.set('saved', 'true');
        const qs = sp.toString();
        return requestJson<{ readings: ReadingHistoryRow[] }>(`/api/readings${qs ? `?${qs}` : ''}`);
      },
      () => standaloneRuntime.readings(params)
    ),

  readingById: (id: string) =>
    callBackendOrStandalone<{ id: string; saved: boolean; report: StructuredReport }>(
      () => requestJson<{ id: string; saved: boolean; report: StructuredReport }>(`/api/readings/${encodeURIComponent(id)}`),
      () => standaloneRuntime.readingById(id)
    ),

  toggleSaveReading: (id: string, saved: boolean) =>
    callBackendOrStandalone<{ ok: boolean; saved: boolean }>(
      () =>
        requestJson<{ ok: boolean; saved: boolean }>(`/api/readings/${encodeURIComponent(id)}/save`, {
          method: 'PATCH',
          body: JSON.stringify({ saved }),
        }),
      () => standaloneRuntime.toggleSaveReading(id, saved)
    ),

  deleteReading: (id: string) =>
    callBackendOrStandalone<{ ok: boolean }>(
      () => requestJson<{ ok: boolean }>(`/api/readings/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => standaloneRuntime.deleteReading(id)
    ),

  dreams: (q?: string) =>
    callBackendOrStandalone<{ dreams: DreamEntry[] }>(
      () => requestJson<{ dreams: DreamEntry[] }>(`/api/readings/dreams${q ? `?q=${encodeURIComponent(q)}` : ''}`),
      () => standaloneRuntime.dreams(q)
    ),

  async downloadReportPdf(report: StructuredReport) {
    const mode = await detectBackendMode();
    if (mode === 'standalone') {
      // Pure static hosts don't run pdfkit — trigger browser Save-as-PDF (also yields best Devanagari shaping!)
      window.print();
      return;
    }
    const res = await fetch(apiUrl('/api/readings/export-pdf'), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report }),
    });
    if (!res.ok) {
      await readJsonResponse(res, '/api/readings/export-pdf');
      throw new Error('Failed to generate PDF report.');
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/pdf')) {
      throw new Error('Backend did not return a valid PDF response.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arsha-vidya-${report.engineId}-${report.depth}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },

  async uploadImageWithConsent(params: {
    file: File;
    engineId: string;
    angleLabel: string;
    consentStore: boolean;
    qualityJson: string;
  }) {
    const mode = await detectBackendMode();
    if (mode === 'standalone') {
      return { stored: false, sha256: '' };
    }
    const fd = new FormData();
    fd.append('file', params.file);
    fd.append('engineId', params.engineId);
    fd.append('angleLabel', params.angleLabel);
    fd.append('consentStore', params.consentStore ? 'true' : 'false');
    fd.append('qualityJson', params.qualityJson);
    const res = await fetch(apiUrl('/api/uploads'), {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    return readJsonResponse<{ id?: string; stored: boolean; sha256: string }>(res, '/api/uploads');
  },
};
