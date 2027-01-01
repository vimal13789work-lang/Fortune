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

const rawApiBase = String((import.meta as any).env?.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = rawApiBase.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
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
      `Backend API "${url}" returned HTML instead of JSON (HTTP ${res.status}). ` +
        `This usually means the Express backend server is not running on this origin, or the host's SPA rewrite caught /api/*. ` +
        `Run "npm run dev" / "npm start", deploy api/index.ts on Vercel, or set VITE_API_BASE_URL to your backend URL.`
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

export const api = {
  health: () => requestJson<HealthStatus>('/api/health'),
  me: () => requestJson<{ user: PublicUser | null }>('/api/auth/me'),
  register: (payload: { email: string; name: string; password: string; language?: Language }) =>
    requestJson<{ user: PublicUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email: string; password: string }) =>
    requestJson<{ user: PublicUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload: Partial<Pick<PublicUser, 'name' | 'language' | 'theme' | 'storeImagesConsent' | 'modelTrainingConsent'>>) =>
    requestJson<{ user: PublicUser }>('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  getGeminiKeyStatus: () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key'),
  saveGeminiKey: (apiKey: string) =>
    requestJson<GeminiKeyInfo>('/api/auth/gemini-key', { method: 'PUT', body: JSON.stringify({ apiKey }) }),
  testGeminiKey: () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key/test', { method: 'POST' }),
  removeGeminiKey: () => requestJson<GeminiKeyInfo>('/api/auth/gemini-key', { method: 'DELETE' }),
  deleteAccount: () => requestJson<{ ok: boolean }>('/api/auth/me', { method: 'DELETE' }),

  engines: () => requestJson<{ engines: EngineManifest[] }>('/api/engines'),
  engineDetail: (id: string) =>
    requestJson<{ engine: EngineManifest; methodology: string | null; systemInstructionsPreview: string | null; sources: any[] }>(
      `/api/engines/${encodeURIComponent(id)}`
    ),
  engineKnowledge: (id: string, q: string) =>
    requestJson<{ engineId: string; version: string; retrieval: any }>(
      `/api/engines/${encodeURIComponent(id)}/knowledge?q=${encodeURIComponent(q)}`
    ),
  tarotMeta: () => requestJson<{ deck: TarotCard[]; spreads: Record<string, any> }>('/api/engines/meta/tarot-deck'),
  ramalMeta: () =>
    requestJson<{ figures: Array<{ pattern: string; name: string; nameHi: string; theme: string; themeHi: string }> }>(
      '/api/engines/meta/ramal-figures'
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
    requestJson<{ readingId: string; savedToHistory: boolean; report: StructuredReport }>(
      `/api/engines/${encodeURIComponent(engineId)}/read`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  libraries: () => requestJson<{ libraries: LibrarySummary[] }>('/api/libraries'),

  readings: (params?: { engineId?: string; saved?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.engineId) sp.set('engineId', params.engineId);
    if (params?.saved) sp.set('saved', 'true');
    const qs = sp.toString();
    return requestJson<{ readings: ReadingHistoryRow[] }>(`/api/readings${qs ? `?${qs}` : ''}`);
  },
  readingById: (id: string) =>
    requestJson<{ id: string; saved: boolean; report: StructuredReport }>(`/api/readings/${encodeURIComponent(id)}`),
  toggleSaveReading: (id: string, saved: boolean) =>
    requestJson<{ ok: boolean; saved: boolean }>(`/api/readings/${encodeURIComponent(id)}/save`, {
      method: 'PATCH',
      body: JSON.stringify({ saved }),
    }),
  deleteReading: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/readings/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  dreams: (q?: string) =>
    requestJson<{ dreams: DreamEntry[] }>(`/api/readings/dreams${q ? `?q=${encodeURIComponent(q)}` : ''}`),

  async downloadReportPdf(report: StructuredReport) {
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
