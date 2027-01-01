import { config } from './config.js';

export interface GeminiImagePart {
  mimeType: string;
  dataBase64: string;
}

export interface GeminiCallOptions {
  systemInstruction: string;
  prompt: string;
  images?: GeminiImagePart[];
  temperature?: number;
  jsonMode?: boolean;
  timeoutMs?: number;
  apiKeyOverride?: string | null;
}

export interface GeminiCallResult {
  ok: boolean;
  text?: string;
  model: string;
  keySource?: 'user' | 'server' | 'none';
  reason?: 'no_api_key' | 'network_error' | 'api_error' | 'timeout' | 'empty_response';
  errorMessage?: string;
}

export interface GeminiVerifyResult {
  ok: boolean;
  status: 'linked' | 'not_available' | 'not_working';
  httpStatus?: number;
  errorMessage?: string;
  checkedAt: string;
}

/**
 * Verifies a Gemini API key via the lightweight models listing endpoint
 * using the x-goog-api-key header (so the key never appears in URL logs).
 */
export async function verifyGeminiApiKey(rawKey?: string | null, timeoutMs = 10000): Promise<GeminiVerifyResult> {
  const checkedAt = new Date().toISOString();
  const apiKey = (rawKey || '').trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 'not_available',
      errorMessage: 'No API key is configured.',
      checkedAt,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
      signal: controller.signal,
    });

    if (response.ok) {
      return {
        ok: true,
        status: 'linked',
        httpStatus: response.status,
        checkedAt,
      };
    }

    const bodyText = await response.text().catch(() => '');
    let concise = `HTTP ${response.status}`;
    try {
      const parsed = JSON.parse(bodyText);
      if (parsed?.error?.message) {
        concise = `HTTP ${response.status}: ${String(parsed.error.message).slice(0, 180)}`;
      }
    } catch {
      if (bodyText) concise = `HTTP ${response.status}: ${bodyText.slice(0, 140)}`;
    }

    // Never echo the API key back in error messages
    const safeError = concise.replaceAll(apiKey, '[REDACTED]');
    return {
      ok: false,
      status: 'not_working',
      httpStatus: response.status,
      errorMessage: safeError,
      checkedAt,
    };
  } catch (err: any) {
    const msg =
      err?.name === 'AbortError'
        ? 'Verification request timed out. Check your internet connection and retry.'
        : err?.message || 'Network error while verifying Gemini API key.';
    return {
      ok: false,
      status: 'not_working',
      errorMessage: String(msg).replaceAll(apiKey, '[REDACTED]'),
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function callGemini(options: GeminiCallOptions): Promise<GeminiCallResult> {
  const override = (options.apiKeyOverride || '').trim();
  const serverKey = config.geminiApiKey.trim();
  const apiKey = override || serverKey;
  const keySource: 'user' | 'server' | 'none' = override ? 'user' : serverKey ? 'server' : 'none';

  if (!apiKey) {
    return {
      ok: false,
      model: config.geminiModel,
      keySource,
      reason: 'no_api_key',
      errorMessage:
        'API key not available. Add your personal Gemini API key in Settings (or configure GEMINI_API_KEY on the server) for live AI synthesis.',
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.geminiModel
  )}:generateContent`;

  const parts: any[] = [{ text: options.prompt }];
  if (options.images && options.images.length > 0) {
    for (const img of options.images.slice(0, 4)) {
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.dataBase64,
        },
      });
    }
  }

  const body: Record<string, any> = {
    systemInstruction: {
      parts: [{ text: options.systemInstruction }],
    },
    contents: [
      {
        role: 'user',
        parts,
      },
    ],
    generationConfig: {
      temperature: options.temperature ?? 0.4,
      ...(options.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 25000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        ok: false,
        model: config.geminiModel,
        keySource,
        reason: 'api_error',
        errorMessage: `Gemini API returned HTTP ${response.status}: ${errText.slice(0, 220).replaceAll(apiKey, '[REDACTED]')}`,
      };
    }

    const data = (await response.json()) as any;
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
      .join('')
      .trim();

    if (!text) {
      return {
        ok: false,
        model: config.geminiModel,
        keySource,
        reason: 'empty_response',
        errorMessage: 'Gemini API returned an empty response payload.',
      };
    }

    return {
      ok: true,
      text,
      model: config.geminiModel,
      keySource,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        model: config.geminiModel,
        keySource,
        reason: 'timeout',
        errorMessage: 'Gemini API request timed out.',
      };
    }
    return {
      ok: false,
      model: config.geminiModel,
      keySource,
      reason: 'network_error',
      errorMessage: String(err?.message || 'Network failure while contacting Gemini API.').replaceAll(
        apiKey,
        '[REDACTED]'
      ),
    };
  } finally {
    clearTimeout(timer);
  }
}
