import { getEngine, listActiveEngines, listAllManifests } from '../../server/engines/catalog.js';
import { setGeminiCaller } from '../../server/engines/shared/geminiBridge.js';
import { FULL_TAROT_DECK, TAROT_SPREADS } from '../../server/engines/shared/tarotDeck.js';
import { RAMAL_FIGURES } from '../../server/engines/other-vidyas/engine.js';
import { extractDreamSymbols } from '../../server/engines/dream-science/engine.js';
import { sha256HexSync } from '../../server/engines/shared/rag.js';
import type {
  DreamEntry,
  EngineManifest,
  GeminiKeyInfo,
  GeminiKeyStatus,
  HealthStatus,
  Language,
  LibrarySummary,
  PublicUser,
  ReadingDepth,
  ReadingHistoryRow,
  StructuredReport,
} from '../types';

const LS_KEY_GEMINI = 'arsha_personal_gemini_key';
const LS_KEY_GEMINI_META = 'arsha_personal_gemini_meta';
const LS_KEY_USER = 'arsha_local_user';
const LS_KEY_READINGS = 'arsha_local_readings';
const LS_KEY_DREAMS = 'arsha_local_dreams';
const GEMINI_KEY_PAGE_URL = 'https://aistudio.google.com/apikey';
const DEFAULT_MODEL = 'gemini-2.5-flash';

function maskKey(key: string): string {
  const t = key.trim();
  if (t.length <= 8) return '••••••••';
  return `${t.slice(0, 4)}••••${t.slice(-4)}`;
}

function readJsonLs<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonLs(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function getStoredGeminiKey(): string {
  try {
    return (localStorage.getItem(LS_KEY_GEMINI) || '').trim();
  } catch {
    return '';
  }
}

interface StoredGeminiMeta {
  status: GeminiKeyStatus;
  errorMessage: string | null;
  checkedAt: string | null;
}

function getStoredGeminiMeta(): StoredGeminiMeta {
  const hasKey = getStoredGeminiKey().length > 0;
  const fallback: StoredGeminiMeta = {
    status: hasKey ? 'not_working' : 'not_available',
    errorMessage: null,
    checkedAt: null,
  };
  return readJsonLs<StoredGeminiMeta>(LS_KEY_GEMINI_META, fallback);
}

async function verifyKeyInBrowser(rawKey: string): Promise<StoredGeminiMeta> {
  const checkedAt = new Date().toISOString();
  const apiKey = rawKey.trim();
  if (!apiKey) {
    return { status: 'not_available', errorMessage: 'No API key is configured.', checkedAt };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
      signal: controller.signal,
    });
    if (res.ok) {
      return { status: 'linked', errorMessage: null, checkedAt };
    }
    const text = await res.text().catch(() => '');
    let concise = `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error?.message) concise = `HTTP ${res.status}: ${String(parsed.error.message).slice(0, 180)}`;
    } catch {
      if (text) concise = `HTTP ${res.status}: ${text.slice(0, 140)}`;
    }
    return {
      status: 'not_working',
      errorMessage: concise.replaceAll(apiKey, '[REDACTED]'),
      checkedAt,
    };
  } catch (err: any) {
    return {
      status: 'not_working',
      errorMessage: String(
        err?.name === 'AbortError'
          ? 'Verification timed out. Check your connection and retry.'
          : err?.message || 'Network error while verifying Gemini API key.'
      ).replaceAll(apiKey, '[REDACTED]'),
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}

let bridgeBound = false;

export function ensureBrowserGeminiBridge() {
  if (bridgeBound || typeof window === 'undefined') return;
  bridgeBound = true;
  setGeminiCaller(async (options) => {
    const apiKey = (options.apiKeyOverride || getStoredGeminiKey()).trim();
    if (!apiKey) {
      return {
        ok: false,
        model: DEFAULT_MODEL,
        keySource: 'none',
        reason: 'no_api_key',
        errorMessage:
          'API key not available. Paste your personal Gemini API key in Settings for live AI synthesis.',
      };
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      DEFAULT_MODEL
    )}:generateContent`;

    const parts: any[] = [{ text: options.prompt }];
    if (options.images && options.images.length > 0) {
      for (const img of options.images.slice(0, 4)) {
        parts.push({ inlineData: { mimeType: img.mimeType, data: img.dataBase64 } });
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 25000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: options.systemInstruction }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: options.temperature ?? 0.4,
            ...(options.jsonMode ? { responseMimeType: 'application/json' } : {}),
          },
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return {
          ok: false,
          model: DEFAULT_MODEL,
          keySource: 'user',
          reason: 'api_error',
          errorMessage: `Gemini API returned HTTP ${res.status}: ${errText.slice(0, 220).replaceAll(apiKey, '[REDACTED]')}`,
        };
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
        .join('')
        .trim();
      if (!text) {
        return {
          ok: false,
          model: DEFAULT_MODEL,
          keySource: 'user',
          reason: 'empty_response',
          errorMessage: 'Gemini API returned an empty response payload.',
        };
      }
      return { ok: true, text, model: DEFAULT_MODEL, keySource: 'user' };
    } catch (err: any) {
      return {
        ok: false,
        model: DEFAULT_MODEL,
        keySource: 'user',
        reason: err?.name === 'AbortError' ? 'timeout' : 'network_error',
        errorMessage: String(err?.message || 'Network failure contacting Gemini API.').replaceAll(apiKey, '[REDACTED]'),
      };
    } finally {
      clearTimeout(timer);
    }
  });
}

function hydrateUserWithKey(base: PublicUser | null): PublicUser | null {
  if (!base) return null;
  const key = getStoredGeminiKey();
  const meta = getStoredGeminiMeta();
  return {
    ...base,
    hasPersonalGeminiKey: Boolean(key),
    geminiKeyMask: key ? maskKey(key) : null,
    geminiKeyStatus: key ? meta.status : 'not_available',
    geminiKeyError: key ? meta.errorMessage : null,
    geminiKeyCheckedAt: key ? meta.checkedAt : null,
  };
}

interface StoredReading {
  id: string;
  engine_id: string;
  engine_version: string;
  language: Language;
  depth: ReadingDepth;
  title: string;
  ai_mode: string;
  saved: number;
  created_at: string;
  report: StructuredReport;
}

export const standaloneRuntime = {
  health(): HealthStatus {
    const key = getStoredGeminiKey();
    const meta = getStoredGeminiMeta();
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: { engine: 'browser_localstorage', status: 'ok' },
      aiProvider: {
        provider: 'gemini',
        model: DEFAULT_MODEL,
        configured: Boolean(key) && meta.status === 'linked',
        note:
          key && meta.status === 'linked'
            ? 'Live Gemini synthesis enabled with your personal browser key.'
            : 'Standalone browser mode — paste your personal Gemini API key in Settings for live AI.',
      },
      activeEngines: listActiveEngines().length,
    };
  },

  me(): { user: PublicUser | null } {
    return { user: hydrateUserWithKey(readJsonLs<PublicUser | null>(LS_KEY_USER, null)) };
  },

  register(payload: { email: string; name: string; password: string; language?: Language }): { user: PublicUser } {
    const now = new Date().toISOString();
    const user: PublicUser = {
      id: crypto.randomUUID(),
      email: payload.email.toLowerCase(),
      name: payload.name.trim(),
      language: payload.language || 'en',
      theme: (localStorage.getItem('arsha_theme') as 'dark' | 'light') || 'dark',
      storeImagesConsent: false,
      modelTrainingConsent: false,
      createdAt: now,
      updatedAt: now,
    };
    writeJsonLs(LS_KEY_USER, user);
    return { user: hydrateUserWithKey(user)! };
  },

  login(payload: { email: string; password: string }): { user: PublicUser } {
    const existing = readJsonLs<PublicUser | null>(LS_KEY_USER, null);
    if (existing && existing.email === payload.email.toLowerCase()) {
      return { user: hydrateUserWithKey(existing)! };
    }
    const nameFromEmail = payload.email.split('@')[0] || 'Seeker';
    return this.register({ email: payload.email, name: nameFromEmail, password: payload.password });
  },

  logout() {
    localStorage.removeItem(LS_KEY_USER);
    return { ok: true };
  },

  updateProfile(payload: Partial<Pick<PublicUser, 'name' | 'language' | 'theme' | 'storeImagesConsent' | 'modelTrainingConsent'>>) {
    const current = readJsonLs<PublicUser | null>(LS_KEY_USER, null);
    if (!current) throw new Error('Please sign in first.');
    const updated: PublicUser = { ...current, ...payload, updatedAt: new Date().toISOString() };
    writeJsonLs(LS_KEY_USER, updated);
    return { user: hydrateUserWithKey(updated)! };
  },

  deleteAccount() {
    localStorage.removeItem(LS_KEY_USER);
    localStorage.removeItem(LS_KEY_READINGS);
    localStorage.removeItem(LS_KEY_DREAMS);
    localStorage.removeItem(LS_KEY_GEMINI);
    localStorage.removeItem(LS_KEY_GEMINI_META);
    return { ok: true };
  },

  getGeminiKeyStatus(): GeminiKeyInfo {
    const key = getStoredGeminiKey();
    const meta = getStoredGeminiMeta();
    return {
      source: key ? 'user' : 'none',
      hasPersonalKey: Boolean(key),
      serverConfigured: false,
      status: key ? meta.status : 'not_available',
      maskedKey: key ? maskKey(key) : null,
      errorMessage: key ? meta.errorMessage : null,
      checkedAt: key ? meta.checkedAt : null,
      generateUrl: GEMINI_KEY_PAGE_URL,
    };
  },

  async saveGeminiKey(apiKey: string): Promise<GeminiKeyInfo> {
    const trimmed = apiKey.trim();
    if (trimmed.length < 10) {
      throw new Error('Please paste a valid Gemini API key.');
    }
    localStorage.setItem(LS_KEY_GEMINI, trimmed);
    const meta = await verifyKeyInBrowser(trimmed);
    writeJsonLs(LS_KEY_GEMINI_META, meta);
    const current = hydrateUserWithKey(readJsonLs<PublicUser | null>(LS_KEY_USER, null)) || undefined;
    return {
      source: 'user',
      hasPersonalKey: true,
      serverConfigured: false,
      status: meta.status,
      maskedKey: maskKey(trimmed),
      errorMessage: meta.errorMessage,
      checkedAt: meta.checkedAt,
      generateUrl: GEMINI_KEY_PAGE_URL,
      user: current,
    };
  },

  async testGeminiKey(): Promise<GeminiKeyInfo> {
    const key = getStoredGeminiKey();
    if (!key) return this.getGeminiKeyStatus();
    const meta = await verifyKeyInBrowser(key);
    writeJsonLs(LS_KEY_GEMINI_META, meta);
    const current = hydrateUserWithKey(readJsonLs<PublicUser | null>(LS_KEY_USER, null)) || undefined;
    return {
      source: 'user',
      hasPersonalKey: true,
      serverConfigured: false,
      status: meta.status,
      maskedKey: maskKey(key),
      errorMessage: meta.errorMessage,
      checkedAt: meta.checkedAt,
      generateUrl: GEMINI_KEY_PAGE_URL,
      user: current,
    };
  },

  removeGeminiKey(): GeminiKeyInfo {
    localStorage.removeItem(LS_KEY_GEMINI);
    localStorage.removeItem(LS_KEY_GEMINI_META);
    const current = hydrateUserWithKey(readJsonLs<PublicUser | null>(LS_KEY_USER, null)) || undefined;
    return {
      source: 'none',
      hasPersonalKey: false,
      serverConfigured: false,
      status: 'not_available',
      maskedKey: null,
      errorMessage: null,
      checkedAt: null,
      generateUrl: GEMINI_KEY_PAGE_URL,
      user: current,
    };
  },

  engines(): { engines: EngineManifest[] } {
    return { engines: listAllManifests() };
  },

  engineDetail(id: string) {
    const manifest = listAllManifests().find((m) => m.id === id);
    if (!manifest) throw new Error('Engine not found.');
    const engine = getEngine(id);
    return {
      engine: manifest,
      methodology: engine?.interpretationMethodology || null,
      systemInstructionsPreview: engine?.systemInstructions || null,
      sources: engine ? engine.getKnowledgePack().sources : [],
    };
  },

  engineKnowledge(id: string, q: string) {
    const engine = getEngine(id);
    if (!engine) throw new Error('Active engine not found.');
    return {
      engineId: engine.manifest.id,
      version: engine.manifest.version,
      retrieval: engine.retrieve(q, 10),
    };
  },

  tarotMeta() {
    return { deck: FULL_TAROT_DECK, spreads: TAROT_SPREADS };
  },

  ramalMeta() {
    return { figures: RAMAL_FIGURES };
  },

  async runReading(
    engineId: string,
    payload: {
      language: Language;
      depth: ReadingDepth;
      question?: string;
      data: Record<string, any>;
      images?: any[];
      saveReading?: boolean;
    }
  ): Promise<{ readingId: string; savedToHistory: boolean; report: StructuredReport }> {
    ensureBrowserGeminiBridge();
    const engine = getEngine(engineId);
    if (!engine) throw new Error('Engine not active or not found.');

    const personalKey = getStoredGeminiKey() || null;
    const report = await engine.run({
      language: payload.language,
      depth: payload.depth,
      question: payload.question,
      data: payload.data,
      images: payload.images,
      apiKeyOverride: personalKey,
    });

    const readingId = crypto.randomUUID();
    report.id = readingId;

    const existingReadings = readJsonLs<StoredReading[]>(LS_KEY_READINGS, []);
    existingReadings.unshift({
      id: readingId,
      engine_id: engine.manifest.id,
      engine_version: engine.manifest.version,
      language: payload.language,
      depth: payload.depth,
      title: report.title,
      ai_mode: report.aiMode,
      saved: payload.saveReading ? 1 : 0,
      created_at: report.generatedAt,
      report,
    });
    writeJsonLs(LS_KEY_READINGS, existingReadings.slice(0, 100));

    if (engine.manifest.id === 'dream-science') {
      const narrative = String(payload.data?.narrative || payload.question || '').trim();
      if (narrative) {
        const symbols = extractDreamSymbols(narrative).map((s) => ({
          key: s.key,
          label: s.label,
          labelHi: s.labelHi,
        }));
        const dreams = readJsonLs<DreamEntry[]>(LS_KEY_DREAMS, []);
        dreams.unshift({
          id: crypto.randomUUID(),
          reading_id: readingId,
          language: payload.language,
          title: String(payload.data?.title || narrative.slice(0, 60)),
          narrative,
          symbols,
          emotional_tone: String(payload.data?.emotionalTone || 'neutral'),
          dream_time: String(payload.data?.dreamTime || 'unspecified'),
          created_at: report.generatedAt,
        });
        writeJsonLs(LS_KEY_DREAMS, dreams.slice(0, 100));
      }
    }

    return { readingId, savedToHistory: true, report };
  },

  libraries(): { libraries: LibrarySummary[] } {
    const libraries: LibrarySummary[] = listActiveEngines().map((engine) => {
      const pack = engine.getKnowledgePack();
      const jsonStr = JSON.stringify(pack, null, 2);
      const bytes = new TextEncoder().encode(jsonStr).byteLength;
      return {
        engineId: engine.manifest.id,
        engineNumber: engine.manifest.number,
        engineName: engine.manifest.name,
        engineNameHi: engine.manifest.nameHi,
        version: pack.version,
        lastUpdated: pack.lastUpdated,
        historicalOriginSummary: pack.historicalOriginSummary,
        historicalOriginSummaryHi: pack.historicalOriginSummaryHi,
        sourceCount: pack.sources.length,
        indexedDocuments: pack.indexedDocuments,
        pagesProcessed: pack.pagesProcessed,
        indexingStatus: 'indexed',
        verificationStatus: engine.manifest.libraryStats.verificationStatus,
        totalBytes: bytes,
        sha256: sha256HexSync(jsonStr),
        sources: pack.sources,
      };
    });
    return { libraries };
  },

  getRawLibraryPack(engineId: string) {
    const engine = getEngine(engineId);
    if (!engine) return null;
    const pack = engine.getKnowledgePack();
    const jsonStr = JSON.stringify(pack, null, 2);
    const bytes = new TextEncoder().encode(jsonStr);
    return {
      pack,
      bytes,
      totalBytes: bytes.byteLength,
      sha256: sha256HexSync(jsonStr),
      version: pack.version,
    };
  },

  readings(params?: { engineId?: string; saved?: boolean }): { readings: ReadingHistoryRow[] } {
    let items = readJsonLs<StoredReading[]>(LS_KEY_READINGS, []);
    if (params?.engineId) items = items.filter((r) => r.engine_id === params.engineId);
    if (params?.saved) items = items.filter((r) => r.saved === 1);
    return {
      readings: items.map(({ report: _report, ...row }) => row),
    };
  },

  readingById(id: string): { id: string; saved: boolean; report: StructuredReport } {
    const found = readJsonLs<StoredReading[]>(LS_KEY_READINGS, []).find((r) => r.id === id);
    if (!found) throw new Error('Reading not found.');
    return { id: found.id, saved: found.saved === 1, report: found.report };
  },

  toggleSaveReading(id: string, saved: boolean) {
    const items = readJsonLs<StoredReading[]>(LS_KEY_READINGS, []);
    const target = items.find((r) => r.id === id);
    if (!target) throw new Error('Reading not found.');
    target.saved = saved ? 1 : 0;
    writeJsonLs(LS_KEY_READINGS, items);
    return { ok: true, saved };
  },

  deleteReading(id: string) {
    const items = readJsonLs<StoredReading[]>(LS_KEY_READINGS, []).filter((r) => r.id !== id);
    writeJsonLs(LS_KEY_READINGS, items);
    return { ok: true };
  },

  dreams(q?: string): { dreams: DreamEntry[] } {
    const items = readJsonLs<DreamEntry[]>(LS_KEY_DREAMS, []);
    const query = (q || '').trim().toLowerCase();
    if (!query) return { dreams: items };
    return {
      dreams: items.filter((d) =>
        `${d.title} ${d.narrative} ${JSON.stringify(d.symbols)}`.toLowerCase().includes(query)
      ),
    };
  },
};
