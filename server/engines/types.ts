export type Language = 'en' | 'hi';
export type ReadingDepth = 'short' | 'detailed' | 'advanced';

export interface SourceRef {
  id: string;
  title: string;
  author: string;
  publication: string;
  year: string;
  url: string;
  tradition: 'historical' | 'academic' | 'manuscript' | 'institutional' | 'modern_reference';
  verificationStatus: 'verified_url' | 'bibliographic_record';
  historicalOrigin: string;
  notes?: string;
}

export interface KnowledgeEntry {
  id: string;
  engineId: string;
  topic: string;
  title: string;
  titleHi: string;
  content: string;
  contentHi: string;
  category: 'historical' | 'modern_interpretation' | 'conflicting_tradition' | 'scientific_context' | 'methodology' | 'symbol';
  tags: string[];
  sourceIds: string[];
  conflictsWith?: string[];
  pageEstimate: number;
}

export interface EngineKnowledgePack {
  engineId: string;
  engineName: string;
  version: string;
  lastUpdated: string;
  historicalOriginSummary: string;
  historicalOriginSummaryHi: string;
  indexedDocuments: number;
  pagesProcessed: number;
  sources: SourceRef[];
  entries: KnowledgeEntry[];
}

export interface RetrievalHit {
  entry: KnowledgeEntry;
  score: number;
  matchedTerms: string[];
}

export interface RetrievalResult {
  engineId: string;
  query: string;
  hits: RetrievalHit[];
  conflictsDetected: Array<{
    entryId: string;
    conflictsWithId: string;
    note: string;
  }>;
  sourcesUsed: SourceRef[];
  status: 'ok' | 'empty' | 'error';
  errorMessage?: string;
}

export interface EngineUpdateEntry {
  version: string;
  date: string;
  notes: string;
}

export interface EngineManifest {
  id: string;
  number: string;
  name: string;
  nameHi: string;
  shortDescription: string;
  shortDescriptionHi: string;
  inputType: 'images' | 'interactive_cards' | 'images_or_video_frames' | 'text_voice' | 'birth_and_name' | 'multi_discipline';
  supportsImages: boolean;
  features: string[];
  featuresHi: string[];
  version: string;
  lastUpdated: string;
  status: 'active' | 'future_slot';
  aiModelConfig: {
    provider: 'gemini';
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
  updateHistory: EngineUpdateEntry[];
  reportTemplateId: string;
  processingWorkflow: string[];
}

export interface UploadedImageInput {
  id?: string;
  mimeType: string;
  dataBase64: string;
  angleLabel?: string;
  qualityScore?: number;
  qualityWarnings?: string[];
  fileName?: string;
}

export interface EngineRunInput {
  language: Language;
  depth: ReadingDepth;
  question?: string;
  data: Record<string, any>;
  images?: UploadedImageInput[];
  simulateKnowledgeFailure?: boolean;
  apiKeyOverride?: string | null;
}

export interface ReportSections {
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
  sections: ReportSections;
}

export interface WisdomEngine {
  manifest: EngineManifest;
  systemInstructions: string;
  interpretationMethodology: string;
  getKnowledgePack(): EngineKnowledgePack;
  buildPrompt(input: EngineRunInput, retrieval: RetrievalResult): string;
  retrieve(query: string, limit?: number): RetrievalResult;
  run(input: EngineRunInput): Promise<StructuredReport>;
}
