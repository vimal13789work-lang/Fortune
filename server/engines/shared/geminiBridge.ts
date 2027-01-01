export interface BridgeImagePart {
  mimeType: string;
  dataBase64: string;
}

export interface BridgeCallOptions {
  systemInstruction: string;
  prompt: string;
  images?: BridgeImagePart[];
  temperature?: number;
  jsonMode?: boolean;
  timeoutMs?: number;
  apiKeyOverride?: string | null;
}

export interface BridgeCallResult {
  ok: boolean;
  text?: string;
  model: string;
  keySource?: 'user' | 'server' | 'none';
  reason?: 'no_api_key' | 'network_error' | 'api_error' | 'timeout' | 'empty_response';
  errorMessage?: string;
}

type BridgeCaller = (options: BridgeCallOptions) => Promise<BridgeCallResult>;

let activeCaller: BridgeCaller = async () => ({
  ok: false,
  model: 'gemini-2.5-flash',
  keySource: 'none',
  reason: 'no_api_key',
  errorMessage:
    'API key not available. Add your personal Gemini API key in Settings for live AI synthesis.',
});

export function setGeminiCaller(caller: BridgeCaller) {
  activeCaller = caller;
}

export function callGeminiBridge(options: BridgeCallOptions): Promise<BridgeCallResult> {
  return activeCaller(options);
}
