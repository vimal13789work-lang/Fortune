import { Router } from 'express';
import { getDb } from '../db.js';
import { requireAuth } from '../auth.js';
import { generateReportPdfBuffer } from '../pdf.js';
import type { StructuredReport } from '../engines/types.js';

const router = Router();

// Direct PDF export accepts a report JSON payload (works for guest readings too!)
router.post('/export-pdf', async (req, res) => {
  try {
    const report = req.body?.report as StructuredReport;
    if (!report || !report.sections || !report.engineName) {
      res.status(400).json({ error: 'Valid structured report payload required.' });
      return;
    }
    const pdfBuffer = await generateReportPdfBuffer(report);
    const safeName = report.engineId.replace(/[^a-z0-9-]/gi, '');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="arsha-vidya-${safeName}-report.pdf"`);
    res.send(pdfBuffer);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'PDF generation failed.' });
  }
});

router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  const engineFilter = typeof req.query.engineId === 'string' ? req.query.engineId : '';
  const savedOnly = req.query.saved === 'true';

  let sql = `SELECT id, engine_id, engine_version, language, depth, title, ai_mode, saved, created_at FROM readings WHERE user_id = ?`;
  const params: any[] = [req.user!.id];
  if (engineFilter) {
    sql += ` AND engine_id = ?`;
    params.push(engineFilter);
  }
  if (savedOnly) {
    sql += ` AND saved = 1`;
  }
  sql += ` ORDER BY created_at DESC LIMIT 100`;

  const rows = db.prepare(sql).all(...params);
  res.json({ readings: rows });
});

router.get('/dreams', requireAuth, (req, res) => {
  const db = getDb();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  let rows: any[];
  if (q) {
    const like = `%${q}%`;
    rows = db
      .prepare(
        `SELECT * FROM dream_entries
         WHERE user_id = ? AND (title LIKE ? OR narrative LIKE ? OR symbols_json LIKE ?)
         ORDER BY created_at DESC LIMIT 100`
      )
      .all(req.user!.id, like, like, like);
  } else {
    rows = db
      .prepare(`SELECT * FROM dream_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`)
      .all(req.user!.id);
  }

  res.json({
    dreams: rows.map((r) => ({
      ...r,
      symbols: JSON.parse(r.symbols_json || '[]'),
    })),
  });
});

router.get('/:id', requireAuth, (req, res) => {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM readings WHERE id = ? AND user_id = ?`)
    .get(req.params.id, req.user!.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Reading not found.' });
    return;
  }
  res.json({
    id: row.id,
    saved: Boolean(row.saved),
    report: JSON.parse(row.report_json),
  });
});

router.patch('/:id/save', requireAuth, (req, res) => {
  const db = getDb();
  const saved = req.body?.saved ? 1 : 0;
  const info = db
    .prepare(`UPDATE readings SET saved = ? WHERE id = ? AND user_id = ?`)
    .run(saved, req.params.id, req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Reading not found.' });
    return;
  }
  res.json({ ok: true, saved: Boolean(saved) });
});

router.get('/:id/pdf', requireAuth, async (req, res) => {
  const db = getDb();
  const row = db
    .prepare(`SELECT report_json, engine_id FROM readings WHERE id = ? AND user_id = ?`)
    .get(req.params.id, req.user!.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Reading not found.' });
    return;
  }
  try {
    const report = JSON.parse(row.report_json) as StructuredReport;
    const pdfBuffer = await generateReportPdfBuffer(report);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="arsha-vidya-${row.engine_id}-${req.params.id.slice(0, 8)}.pdf"`);
    res.send(pdfBuffer);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'PDF generation failed.' });
  }
});

router.delete('/:id', requireAuth, (req, res) => {
  const db = getDb();
  db.prepare(`DELETE FROM readings WHERE id = ? AND user_id = ?`).run(req.params.id, req.user!.id);
  res.json({ ok: true });
});

export default router;
