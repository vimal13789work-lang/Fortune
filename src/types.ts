export type Language = 'en' | 'hi';
export type ThemeMode = 'dark' | 'light';
export type ReadingDepth = 'short' | 'detailed' | 'advanced';

export type GeminiKeyStatus = 'linked' | 'not_available' | 'not_working';

export interface GeminiKeyInfo {
  source: 'user' | 'server' | 'none';
  hasPersonalKey: boolean;
  serverConfigured: boolean;
  status: GeminiKeyStatus;
  maskedKey: string | null;
  errorMessage: string | null;
  checkedAt: string | null;
  generateUrl: string;
  user?: PublicUser;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  language: Language;
  theme: ThemeMode;
  storeImagesConsent: boolean;
  modelTrainingConsent: boolean;
  hasPersonalGeminiKey?: boolean;
  geminiKeyMask?: string | null;
  geminiKeyStatus?: GeminiKeyStatus;
  geminiKeyError?: string | null;
  geminiKeyCheckedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SourceRef {
  id: string;
  title: string;
  author: string;
  publication: string;
  year: string;
  url: string;
  tradition: string;
  verificationStatus: string;
  historicalOrigin: string;
  notes?: string;
}

export interface EngineManifest {
  id: string;
  number: string;
  name: string;
  nameHi: string;
  shortDescription: string;
  shortDescriptionHi: string;
  inputType: string;
  supportsImages: boolean;
  features: string[];
  featuresHi: string[];
  version: string;
  lastUpdated: string;
  status: 'active' | 'future_slot';
  aiModelConfig: {
    provider: string;
    defaultModel: string;
    temperature: number;
    multimodal: boolean;
  };
  disclaimer: string;
  disclaimerHi: string;
  libraryStats: {
    sourceCount: number;
    indexedDocuments: number;
    pagesProcessed: number;
    verificationStatus: string;
    downloadSizeBytes: number;
    sha256: string;
  };
  updateHistory: Array<{ version: string; date: string; notes: string }>;
  reportTemplateId: string;
  processingWorkflow: string[];
}

export interface StructuredReport {
  id?: string;
  engineId: string;
  engineName: string;
  engineVersion: string;
  language: Language;
  depth: ReadingDepth;
  title: string;
  generatedAt: string;
  aiMode: 'gemini_live' | 'knowledge_grounded_deterministic' | 'gemini_fallback';
  aiModeLabel: string;
  aiNotice?: string;
  uncertaintyLevel: 'high' | 'moderate';
  retrievalSummary: {
    hitsCount: number;
    conflictsDetected: number;
    knowledgeStatus: 'ok' | 'empty' | 'error';
  };
  computedMetrics?: Record<string, any>;
  sections: {
    userInputSummary: string;
    imageOrDataAnalysis: string | string[];
    traditionalInterpretation: string | string[];
    positiveIndicators: string[];
    areasRequiringAttention: string[];
    careerAndPersonalLifeThemes: string | string[];
    relationshipThemes: string | string[];
    futureOrientedTraditionalReading: string;
    limitationsAndUncertainty: string[];
    referenceSources: SourceRef[];
  };
}

export interface LibrarySummary {
  engineId: string;
  engineNumber: string;
  engineName: string;
  engineNameHi: string;
  version: string;
  lastUpdated: string;
  historicalOriginSummary: string;
  historicalOriginSummaryHi: string;
  sourceCount: number;
  indexedDocuments: number;
  pagesProcessed: number;
  indexingStatus: string;
  verificationStatus: string;
  totalBytes: number;
  sha256: string;
  sources: SourceRef[];
}

export interface HealthStatus {
  status: string;
  timestamp: string;
  database: { engine: string; status: string };
  aiProvider: { provider: string; model: string; configured: boolean; note: string };
  activeEngines: number;
}

export interface TarotCard {
  id: string;
  number: number;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  rank?: string;
  name: string;
  nameHi: string;
  symbol: string;
  element: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  uprightMeaningHi: string;
  reversedMeaningHi: string;
}

export interface ReadingHistoryRow {
  id: string;
  engine_id: string;
  engine_version: string;
  language: Language;
  depth: ReadingDepth;
  title: string;
  ai_mode: string;
  saved: number;
  created_at: string;
}

export interface DreamEntry {
  id: string;
  reading_id: string | null;
  language: Language;
  title: string;
  narrative: string;
  symbols: Array<{ key: string; label: string; labelHi: string }>;
  emotional_tone: string;
  dream_time: string;
  created_at: string;
}

export interface ImageQualityResult {
  width: number;
  height: number;
  brightness: number; // 0..255
  contrast: number; // std dev 0..128
  sharpness: number; // Laplacian variance heuristic
  score: number; // 0..100
  status: 'good' | 'fair' | 'poor';
  warnings: string[];
  warningsHi: string[];
}

export interface UploadedImageItem {
  localId: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  previewUrl: string;
  dataBase64: string;
  angleLabel: string;
  quality: ImageQualityResult;
  storedServerId?: string;
}
