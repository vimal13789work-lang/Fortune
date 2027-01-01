import { Router } from 'express';
import crypto from 'node:crypto';
import { listActiveEngines, getEngine } from '../engines/registry.js';

const router = Router();

function buildLibraryPayload(engineId: string) {
  const engine = getEngine(engineId);
  if (!engine) return null;
  const pack = engine.getKnowledgePack();
  const jsonString = JSON.stringify(pack, null, 2);
  const buffer = Buffer.from(jsonString, 'utf8');
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  return { engine, pack, buffer, sha256 };
}

router.get('/', (_req, res) => {
  const libraries = listActiveEngines().map((engine) => {
    const pack = engine.getKnowledgePack();
    const buffer = Buffer.from(JSON.stringify(pack, null, 2), 'utf8');
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    return {
      engineId: engine.manifest.id,
      engineNumber: engine.manifest.number,
      engineName: engine.manifest.name,
      engineNameHi: engine.manifest.nameHi,
      version: pack.version,
      lastUpdated: pack.lastUpdated,
      historicalOriginSummary: pack.historicalOriginSummary,
      historicalOriginSummaryHi: pack.historicalOriginSummaryHi,
      sourceCount: pack.sources.length,
      indexedDocuments: pack.indexedDocuments,
      pagesProcessed: pack.pagesProcessed,
      indexingStatus: 'indexed',
      verificationStatus: engine.manifest.libraryStats.verificationStatus,
      totalBytes: buffer.byteLength,
      sha256,
      sources: pack.sources,
    };
  });
  res.json({ libraries });
});

router.get('/:engineId/manifest', (req, res) => {
  const built = buildLibraryPayload(req.params.engineId);
  if (!built) {
    res.status(404).json({ error: 'Library package not found.' });
    return;
  }
  res.json({
    engineId: built.pack.engineId,
    version: built.pack.version,
    lastUpdated: built.pack.lastUpdated,
    totalBytes: built.buffer.byteLength,
    sha256: built.sha256,
    sourceCount: built.pack.sources.length,
    entryCount: built.pack.entries.length,
  });
});

/**
 * Genuine HTTP Range-capable library package download.
 * Enables real pause, resume, retry, streaming byte progress, and client-side SHA-256 verification.
 */
router.get('/:engineId/download', (req, res) => {
  const built = buildLibraryPayload(req.params.engineId);
  if (!built) {
    res.status(404).json({ error: 'Library package not found.' });
    return;
  }

  const { buffer, sha256, pack } = built;
  const total = buffer.byteLength;
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('ETag', `"${sha256}"`);
  res.setHeader('X-Content-SHA256', sha256);
  res.setHeader('X-Library-Version', pack.version);
  res.setHeader('X-Total-Bytes', String(total));
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length, ETag, X-Content-SHA256, X-Total-Bytes, X-Library-Version');
  res.setHeader('Content-Disposition', `attachment; filename="arsha-lib-${pack.engineId}-v${pack.version}.json"`);

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
    if (!match) {
      res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
      return;
    }
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    if (start >= total || start > end) {
      res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
      return;
    }
    const slice = buffer.subarray(start, end + 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(slice.byteLength));
    res.send(slice);
    return;
  }

  res.setHeader('Content-Length', String(total));
  res.send(buffer);
});

export default router;
