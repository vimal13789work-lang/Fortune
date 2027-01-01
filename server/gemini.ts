import { config, hasGeminiKey } from './config.js';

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
}

export interface GeminiCallResult {
  ok: boolean;
  text?: string;
  model: string;
  reason?: 'no_api_key' | 'network_error' | 'api_error' | 'timeout' | 'empty_response';
  errorMessage?: string;
}

export async function callGemini(options: GeminiCallOptions): Promise<GeminiCallResult> {
  if (!hasGeminiKey()) {
    return {
      ok: false,
      model: config.geminiModel,
      reason: 'no_api_key',
      errorMessage:
        'GEMINI_API_KEY is not configured on the backend server. Returning transparent knowledge-base-grounded structured analysis without fabricated AI prose.',
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.geminiModel
  )}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;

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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return {
        ok: false,
        model: config.geminiModel,
        reason: 'api_error',
        errorMessage: `Gemini API returned HTTP ${response.status}: ${errText.slice(0, 260)}`,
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
        reason: 'empty_response',
        errorMessage: 'Gemini API returned an empty response payload.',
      };
    }

    return {
      ok: true,
      text,
      model: config.geminiModel,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        model: config.geminiModel,
        reason: 'timeout',
        errorMessage: 'Gemini API request timed out.',
      };
    }
    return {
      ok: false,
      model: config.geminiModel,
      reason: 'network_error',
      errorMessage: err?.message || 'Network failure while contacting Gemini API.',
    };
  } finally {
    clearTimeout(timer);
  }
}
