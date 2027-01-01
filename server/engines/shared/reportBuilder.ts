import { callGeminiBridge, type BridgeImagePart } from './geminiBridge.js';
import type {
  EngineRunInput,
  ReadingDepth,
  RetrievalResult,
  StructuredReport,
  WisdomEngine,
} from '../types.js';

export interface DeterministicFallbackSections {
  userInputSummary: string;
  imageOrDataAnalysis: string | string[];
  traditionalInterpretation: string | string[];
  positiveIndicators: string[];
  areasRequiringAttention: string[];
  careerAndPersonalLifeThemes: string | string[];
  relationshipThemes: string | string[];
  futureOrientedTraditionalReading: string;
  limitationsAndUncertainty: string[];
}

function applyDepthTrim<T extends string | string[]>(value: T, depth: ReadingDepth): T {
  if (!Array.isArray(value)) return value;
  if (depth === 'short') return value.slice(0, 2) as T;
  if (depth === 'detailed') return value.slice(0, 5) as T;
  return value;
}

export function normalizeArray(val: any, fallback: string[]): string[] {
  if (Array.isArray(val)) {
    const clean = val.map((v) => String(v || '').trim()).filter(Boolean);
    return clean.length > 0 ? clean : fallback;
  }
  if (typeof val === 'string' && val.trim()) {
    return [val.trim()];
  }
  return fallback;
}

export async function buildStructuredReport(params: {
  engine: WisdomEngine;
  input: EngineRunInput;
  title: string;
  retrieval: RetrievalResult;
  fallback: DeterministicFallbackSections;
  computedMetrics?: Record<string, any>;
  geminiImages?: BridgeImagePart[];
}): Promise<StructuredReport> {
  const { engine, input, title, retrieval, fallback, computedMetrics, geminiImages } = params;
  const now = new Date().toISOString();

  const prompt = engine.buildPrompt(input, retrieval);
  const jsonContract = `
Return a valid JSON object ONLY (no markdown fences) with these exact keys:
{
  "userInputSummary": "string",
  "imageOrDataAnalysis": ["string", ...],
  "traditionalInterpretation": ["string", ...],
  "positiveIndicators": ["string", ...],
  "areasRequiringAttention": ["string", ...],
  "careerAndPersonalLifeThemes": ["string", ...],
  "relationshipThemes": ["string", ...],
  "futureOrientedTraditionalReading": "string",
  "limitationsAndUncertainty": ["string", ...]
}
Language requirement: Write all field values strictly in ${input.language === 'hi' ? 'Hindi (Devanagari script)' : 'English'}.
Depth requirement: ${input.depth.toUpperCase()} (${
    input.depth === 'short'
      ? 'concise, 2 bullets per array'
      : input.depth === 'detailed'
      ? 'thorough, 3-5 bullets per array'
      : 'comprehensive scholarly comparative synthesis, 4-7 bullets per array referencing conflicting traditions where applicable'
  }).
`;

  const geminiResult = await callGeminiBridge({
    systemInstruction: engine.systemInstructions,
    prompt: `${prompt}\n\n${jsonContract}`,
    images: geminiImages,
    temperature: engine.manifest.aiModelConfig.temperature,
    jsonMode: true,
    apiKeyOverride: input.apiKeyOverride,
  });

  if (geminiResult.ok && geminiResult.text) {
    try {
      const cleaned = geminiResult.text
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      return {
        engineId: engine.manifest.id,
        engineName: input.language === 'hi' ? engine.manifest.nameHi : engine.manifest.name,
        engineVersion: engine.manifest.version,
        language: input.language,
        depth: input.depth,
        title,
        generatedAt: now,
        aiMode: 'gemini_live',
        aiModeLabel: `Live Gemini AI (${geminiResult.model}${
          geminiResult.keySource === 'user' ? ' · Personal Key' : ''
        })`,
        uncertaintyLevel: 'moderate',
        retrievalSummary: {
          hitsCount: retrieval.hits.length,
          conflictsDetected: retrieval.conflictsDetected.length,
          knowledgeStatus: retrieval.status,
        },
        computedMetrics,
        sections: {
          userInputSummary:
            typeof parsed.userInputSummary === 'string' && parsed.userInputSummary.trim()
              ? parsed.userInputSummary.trim()
              : fallback.userInputSummary,
          imageOrDataAnalysis: normalizeArray(
            parsed.imageOrDataAnalysis,
            Array.isArray(fallback.imageOrDataAnalysis)
              ? fallback.imageOrDataAnalysis
              : [fallback.imageOrDataAnalysis]
          ),
          traditionalInterpretation: normalizeArray(
            parsed.traditionalInterpretation,
            Array.isArray(fallback.traditionalInterpretation)
              ? fallback.traditionalInterpretation
              : [fallback.traditionalInterpretation]
          ),
          positiveIndicators: normalizeArray(parsed.positiveIndicators, fallback.positiveIndicators),
          areasRequiringAttention: normalizeArray(
            parsed.areasRequiringAttention,
            fallback.areasRequiringAttention
          ),
          careerAndPersonalLifeThemes: normalizeArray(
            parsed.careerAndPersonalLifeThemes,
            Array.isArray(fallback.careerAndPersonalLifeThemes)
              ? fallback.careerAndPersonalLifeThemes
              : [fallback.careerAndPersonalLifeThemes]
          ),
          relationshipThemes: normalizeArray(
            parsed.relationshipThemes,
            Array.isArray(fallback.relationshipThemes)
              ? fallback.relationshipThemes
              : [fallback.relationshipThemes]
          ),
          futureOrientedTraditionalReading:
            typeof parsed.futureOrientedTraditionalReading === 'string' &&
            parsed.futureOrientedTraditionalReading.trim()
              ? parsed.futureOrientedTraditionalReading.trim()
              : fallback.futureOrientedTraditionalReading,
          limitationsAndUncertainty: normalizeArray(
            parsed.limitationsAndUncertainty,
            fallback.limitationsAndUncertainty
          ),
          referenceSources: retrieval.sourcesUsed,
        },
      };
    } catch {
      // JSON parse failed — transparently downgrade to grounded knowledge output
    }
  }

  const isKeyMissing = geminiResult.reason === 'no_api_key';
  const conflictNotes = retrieval.conflictsDetected.map((c) => c.note);
  const limitations = [
    ...fallback.limitationsAndUncertainty,
    ...conflictNotes,
    ...(isKeyMissing
      ? [
          input.language === 'hi'
            ? 'लाइव AI संश्लेषण के लिए सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं है। यह रिपोर्ट बिना किसी काल्पनिक AI उत्तर के केवल सत्यापित ज्ञान-आधार और पारंपरिक गणनाओं पर आधारित है।'
            : 'GEMINI_API_KEY is not configured on the backend server. This report uses transparent, verified knowledge-base entries and deterministic logic only — no fabricated AI text was generated.',
        ]
      : [
          `Live AI call unavailable (${geminiResult.reason || 'parse_error'}): ${
            geminiResult.errorMessage || 'Invalid structured output.'
          } Returning verified knowledge-base analysis instead.`,
        ]),
  ];

  return {
    engineId: engine.manifest.id,
    engineName: input.language === 'hi' ? engine.manifest.nameHi : engine.manifest.name,
    engineVersion: engine.manifest.version,
    language: input.language,
    depth: input.depth,
    title,
    generatedAt: now,
    aiMode: isKeyMissing ? 'knowledge_grounded_deterministic' : 'gemini_fallback',
    aiModeLabel: isKeyMissing
      ? 'Knowledge-Base Grounded (GEMINI_API_KEY Not Set)'
      : 'Knowledge-Base Fallback (Live AI Error)',
    aiNotice: geminiResult.errorMessage,
    uncertaintyLevel: 'high',
    retrievalSummary: {
      hitsCount: retrieval.hits.length,
      conflictsDetected: retrieval.conflictsDetected.length,
      knowledgeStatus: retrieval.status,
    },
    computedMetrics,
    sections: {
      userInputSummary: fallback.userInputSummary,
      imageOrDataAnalysis: applyDepthTrim(fallback.imageOrDataAnalysis, input.depth),
      traditionalInterpretation: fallback.traditionalInterpretation,
      positiveIndicators: applyDepthTrim(fallback.positiveIndicators, input.depth),
      areasRequiringAttention: applyDepthTrim(fallback.areasRequiringAttention, input.depth),
      careerAndPersonalLifeThemes: applyDepthTrim(fallback.careerAndPersonalLifeThemes, input.depth),
      relationshipThemes: applyDepthTrim(fallback.relationshipThemes, input.depth),
      futureOrientedTraditionalReading: fallback.futureOrientedTraditionalReading,
      limitationsAndUncertainty: limitations,
      referenceSources: retrieval.sourcesUsed,
    },
  };
}
