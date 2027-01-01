import type { EngineManifest, WisdomEngine } from './types.js';
import palmistryEngine from './palmistry/engine.js';
import faceReadingEngine from './face-reading/engine.js';
import tarotEngine from './tarot/engine.js';
import bodyLanguageEngine from './body-language/engine.js';
import dreamScienceEngine from './dream-science/engine.js';
import numerologyEngine from './numerology/engine.js';
import otherVidyasEngine from './other-vidyas/engine.js';
import { getDb } from '../db.js';

const FUTURE_SLOTS: EngineManifest[] = [
  {
    id: 'vedic-astrology',
    number: '08',
    name: 'Vedic Astrology / Kundli (Future Slot)',
    nameHi: 'वैदिक ज्योतिष / कुंडली (भविष्य मॉड्यूल)',
    shortDescription:
      'Intentionally out of scope for v1.0. Architectural slot pre-registered so an ephemeris-backed Kundli module can plug in cleanly without changing core systems.',
    shortDescriptionHi:
      'v1.0 के कार्यक्षेत्र से बाहर। भविष्य में मुख्य संरचना बदले बिना नया कुंडली मॉड्यूल जोड़ने हेतु आरक्षित स्लॉट।',
    inputType: 'birth_and_name',
    supportsImages: false,
    features: ['Reserved Engine Registry ID', 'Independent knowledge base slot', 'Swiss Ephemeris adapter ready'],
    featuresHi: ['आरक्षित इंजन रजिस्ट्री स्लॉट', 'स्वतंत्र ज्ञान-आधार', 'भविष्य विस्तार हेतु तैयार'],
    version: '0.0.0-planned',
    lastUpdated: '2026-12-31',
    status: 'future_slot',
    aiModelConfig: { provider: 'gemini', defaultModel: 'gemini-2.5-flash', temperature: 0.3, multimodal: false },
    disclaimer: 'Not active in v1.0. Planned as an independent future module.',
    disclaimerHi: 'v1.0 में सक्रिय नहीं। भविष्य के स्वतंत्र मॉड्यूल के रूप में नियोजित।',
    libraryStats: {
      sourceCount: 0,
      indexedDocuments: 0,
      pagesProcessed: 0,
      verificationStatus: 'planned',
      downloadSizeBytes: 0,
      sha256: '',
    },
    updateHistory: [{ version: '0.0.0-planned', date: '2026-12-31', notes: 'Slot registered per v1.0 architecture specification.' }],
    reportTemplateId: 'ten-section-v1',
    processingWorkflow: ['Reserved for future ephemeris & planetary calculation module'],
  },
];

const engineMap = new Map<string, WisdomEngine>();

export function registerEngine(engine: WisdomEngine) {
  engineMap.set(engine.manifest.id, engine);
}

// Register all 7 independent v1.0 engines
registerEngine(palmistryEngine);
registerEngine(faceReadingEngine);
registerEngine(tarotEngine);
registerEngine(bodyLanguageEngine);
registerEngine(dreamScienceEngine);
registerEngine(numerologyEngine);
registerEngine(otherVidyasEngine);

export function getEngine(id: string): WisdomEngine | undefined {
  return engineMap.get(id);
}

export function listActiveEngines(): WisdomEngine[] {
  return Array.from(engineMap.values()).sort((a, b) => a.manifest.number.localeCompare(b.manifest.number));
}

export function listAllManifests(): EngineManifest[] {
  return [...listActiveEngines().map((e) => e.manifest), ...FUTURE_SLOTS];
}

export function syncEngineRegistryToDb() {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO engine_registry_log (engine_id, version, status, indexed_documents, pages_processed, last_updated)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(engine_id) DO UPDATE SET
      version = excluded.version,
      status = excluded.status,
      indexed_documents = excluded.indexed_documents,
      pages_processed = excluded.pages_processed,
      last_updated = excluded.last_updated
  `);

  const tx = db.transaction(() => {
    for (const manifest of listAllManifests()) {
      stmt.run(
        manifest.id,
        manifest.version,
        manifest.status,
        manifest.libraryStats.indexedDocuments,
        manifest.libraryStats.pagesProcessed,
        manifest.lastUpdated
      );
    }
  });
  tx();
}
