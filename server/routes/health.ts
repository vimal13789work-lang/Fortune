import { Router } from 'express';
import { config, hasGeminiKey } from '../config.js';
import { listActiveEngines } from '../engines/registry.js';
import { getDb } from '../db.js';

const router = Router();

router.get('/', (_req, res) => {
  let sqliteStatus = 'ok';
  try {
    getDb().prepare('SELECT 1 AS ok').get();
  } catch (err: any) {
    sqliteStatus = `error: ${err?.message || 'unknown'}`;
  }

  res.json({
    status: sqliteStatus === 'ok' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    database: { engine: 'sqlite', status: sqliteStatus },
    aiProvider: {
      provider: 'gemini',
      model: config.geminiModel,
      configured: hasGeminiKey(),
      note: hasGeminiKey()
        ? 'Live Gemini synthesis enabled.'
        : 'GEMINI_API_KEY not set — engines return verified knowledge-base grounded reports transparently.',
    },
    activeEngines: listActiveEngines().length,
  });
});

export default router;
