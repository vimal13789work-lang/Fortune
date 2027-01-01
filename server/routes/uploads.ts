import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { config, ensureDirectories } from '../config.js';
import { getDb } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported image format. Only JPG, JPEG, PNG, and WEBP are allowed.'));
    }
  },
});

router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No image file received.' });
    return;
  }

  const consentGiven = req.body?.consentStore === 'true' || req.body?.consentStore === true;
  const engineId = String(req.body?.engineId || 'palmistry').replace(/[^a-z0-9-]/gi, '');
  const angleLabel = String(req.body?.angleLabel || 'front').slice(0, 60);
  const qualityJson = typeof req.body?.qualityJson === 'string' ? req.body.qualityJson.slice(0, 2000) : null;
  const sha256 = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

  if (!consentGiven) {
    // Explicit privacy guarantee: do NOT write to disk without consent
    res.json({
      stored: false,
      sha256,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      message: 'Image kept in transient memory only because storage consent was not granted.',
    });
    return;
  }

  ensureDirectories();
  const ext = req.file.mimetype === 'image/png' ? 'png' : req.file.mimetype === 'image/webp' ? 'webp' : 'jpg';
  const id = crypto.randomUUID();
  const filePath = path.join(config.storageDir, `${id}.${ext}`);
  fs.writeFileSync(filePath, req.file.buffer);

  const db = getDb();
  db.prepare(
    `INSERT INTO uploads (id, user_id, engine_id, original_name, mime_type, size_bytes, storage_path, sha256, angle_label, quality_json, consent_given, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    id,
    req.user?.id || null,
    engineId,
    req.file.originalname.slice(0, 180),
    req.file.mimetype,
    req.file.size,
    filePath,
    sha256,
    angleLabel,
    qualityJson,
    new Date().toISOString()
  );

  res.status(201).json({
    id,
    stored: true,
    sha256,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    angleLabel,
  });
});

router.delete('/:id', requireAuth, (req, res) => {
  const db = getDb();
  const row = db
    .prepare(`SELECT storage_path FROM uploads WHERE id = ? AND user_id = ?`)
    .get(req.params.id, req.user!.id) as any;
  if (!row) {
    res.status(404).json({ error: 'Uploaded file record not found.' });
    return;
  }
  if (row.storage_path && fs.existsSync(row.storage_path)) {
    fs.unlinkSync(row.storage_path);
  }
  db.prepare(`DELETE FROM uploads WHERE id = ? AND user_id = ?`).run(req.params.id, req.user!.id);
  res.json({ ok: true, deleted: true });
});

export default router;
