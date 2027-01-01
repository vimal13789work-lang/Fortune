import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getEngine, listAllManifests } from '../engines/registry.js';
import { getDb } from '../db.js';
import { getUserDecryptedGeminiKey } from '../auth.js';
import { FULL_TAROT_DECK, TAROT_SPREADS } from '../engines/shared/tarotDeck.js';
import { RAMAL_FIGURES } from '../engines/other-vidyas/engine.js';
import { extractDreamSymbols } from '../engines/dream-science/engine.js';

const router = Router();

const runSchema = z.object({
  language: z.enum(['en', 'hi']).default('en'),
  depth: z.enum(['short', 'detailed', 'advanced']).default('detailed'),
  question: z.string().max(4000).optional(),
  data: z.record(z.any()).default({}),
  images: z
    .array(
      z.object({
        mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
        dataBase64: z.string().max(12_000_000),
        angleLabel: z.string().max(80).optional(),
        qualityScore: z.number().min(0).max(100).optional(),
        qualityWarnings: z.array(z.string().max(200)).max(10).optional(),
        fileName: z.string().max(180).optional(),
      })
    )
    .max(6)
    .optional(),
  saveReading: z.boolean().optional(),
});

router.get('/', (_req, res) => {
  res.json({ engines: listAllManifests() });
});

router.get('/meta/tarot-deck', (_req, res) => {
  res.json({ deck: FULL_TAROT_DECK, spreads: TAROT_SPREADS });
});

router.get('/meta/ramal-figures', (_req, res) => {
  res.json({ figures: RAMAL_FIGURES });
});

router.get('/:id', (req, res) => {
  const manifest = listAllManifests().find((m) => m.id === req.params.id);
  if (!manifest) {
    res.status(404).json({ error: 'Engine not found in registry.' });
    return;
  }
  const engine = getEngine(req.params.id);
  res.json({
    engine: manifest,
    methodology: engine?.interpretationMethodology || null,
    systemInstructionsPreview: engine?.systemInstructions || null,
    sources: engine ? engine.getKnowledgePack().sources : [],
  });
});

router.get('/:id/knowledge', (req, res) => {
  const engine = getEngine(req.params.id);
  if (!engine) {
    res.status(404).json({ error: 'Active engine not found.' });
    return;
  }
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const result = engine.retrieve(q, 10);
  res.json({
    engineId: engine.manifest.id,
    version: engine.manifest.version,
    retrieval: result,
  });
});

router.post('/:id/read', async (req, res) => {
  const engine = getEngine(req.params.id);
  if (!engine) {
    res.status(404).json({ error: 'Engine not active or not found in registry.' });
    return;
  }
  const parsed = runSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid reading input.', details: parsed.error.flatten().fieldErrors });
    return;
  }

  try {
    const personalKey = req.user ? getUserDecryptedGeminiKey(req.user.id) : null;
    const report = await engine.run({
      language: parsed.data.language,
      depth: parsed.data.depth,
      question: parsed.data.question,
      data: parsed.data.data,
      images: parsed.data.images,
      apiKeyOverride: personalKey,
    });

    const readingId = crypto.randomUUID();
    report.id = readingId;

    // Persist to SQLite when authenticated (or if dream journal / history requested)
    if (req.user) {
      const db = getDb();
      const inputMeta = { ...parsed.data.data };
      // Never dump raw base64 images inside readings JSON column
      db.prepare(
        `INSERT INTO readings (id, user_id, engine_id, engine_version, language, depth, title, input_summary_json, report_json, ai_mode, saved, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        readingId,
        req.user.id,
        engine.manifest.id,
        engine.manifest.version,
        parsed.data.language,
        parsed.data.depth,
        report.title,
        JSON.stringify({ question: parsed.data.question || '', data: inputMeta, imageCount: parsed.data.images?.length || 0 }),
        JSON.stringify(report),
        report.aiMode,
        parsed.data.saveReading ? 1 : 0,
        report.generatedAt
      );

      if (engine.manifest.id === 'dream-science') {
        const narrative = String(parsed.data.data?.narrative || parsed.data.question || '').trim();
        if (narrative) {
          const symbols = extractDreamSymbols(narrative).map((s) => ({
            key: s.key,
            label: s.label,
            labelHi: s.labelHi,
          }));
          db.prepare(
            `INSERT INTO dream_entries (id, user_id, reading_id, language, title, narrative, symbols_json, emotional_tone, dream_time, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            crypto.randomUUID(),
            req.user.id,
            readingId,
            parsed.data.language,
            String(parsed.data.data?.title || narrative.slice(0, 60)),
            narrative,
            JSON.stringify(symbols),
            String(parsed.data.data?.emotionalTone || 'neutral'),
            String(parsed.data.data?.dreamTime || 'unspecified'),
            report.generatedAt
          );
        }
      }
    }

    res.json({
      readingId,
      savedToHistory: Boolean(req.user),
      report,
    });
  } catch (err: any) {
    res.status(400).json({ error: err?.message || 'Unable to generate reading report.' });
  }
});

export default router;
