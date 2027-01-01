import { getDb } from '../db.js';
import { callGemini } from '../gemini.js';
import { setGeminiCaller } from './shared/geminiBridge.js';
import { listAllManifests } from './catalog.js';

export {
  FUTURE_SLOTS,
  registerEngine,
  getEngine,
  listActiveEngines,
  listAllManifests,
} from './catalog.js';

// Bind the Node.js Express Gemini client when the server registry loads
setGeminiCaller((opts) => callGemini(opts));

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
