import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { z } from 'zod';
import { getDb } from '../db.js';
import { config, hasGeminiKey } from '../config.js';
import { encryptSecret, maskApiKey } from '../crypto.js';
import { verifyGeminiApiKey } from '../gemini.js';
import {
  createSession,
  destroySession,
  getUserDecryptedGeminiKey,
  hashPassword,
  mapUserRow,
  requireAuth,
  verifyPassword,
} from '../auth.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email().max(180),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
  language: z.enum(['en', 'hi']).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(128),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  language: z.enum(['en', 'hi']).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  storeImagesConsent: z.boolean().optional(),
  modelTrainingConsent: z.boolean().optional(),
});

const geminiKeySchema = z.object({
  apiKey: z.string().trim().min(10, 'API key appears too short.').max(256),
});

router.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details.', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const { hash, salt } = hashPassword(parsed.data.password);

  db.prepare(
    `INSERT INTO users (id, email, name, password_hash, password_salt, language, theme, store_images_consent, model_training_consent, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'dark', 0, 0, ?, ?)`
  ).run(id, email, parsed.data.name, hash, salt, parsed.data.language || 'en', now, now);

  createSession(id, res);
  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  res.status(201).json({ user: mapUserRow(row) });
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email and password.' });
    return;
  }
  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  const row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as any;
  if (!row || !verifyPassword(parsed.data.password, row.password_hash, row.password_salt)) {
    res.status(401).json({ error: 'Incorrect email or password.' });
    return;
  }
  createSession(row.id, res);
  res.json({ user: mapUserRow(row) });
});

router.post('/logout', (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  res.json({ user: req.user || null });
});

router.patch('/profile', requireAuth, (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update payload.' });
    return;
  }
  const db = getDb();
  const current = req.user!;
  const updatedAt = new Date().toISOString();

  db.prepare(
    `UPDATE users
     SET name = ?, language = ?, theme = ?, store_images_consent = ?, model_training_consent = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    parsed.data.name ?? current.name,
    parsed.data.language ?? current.language,
    parsed.data.theme ?? current.theme,
    (parsed.data.storeImagesConsent ?? current.storeImagesConsent) ? 1 : 0,
    (parsed.data.modelTrainingConsent ?? current.modelTrainingConsent) ? 1 : 0,
    updatedAt,
    current.id
  );

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(current.id);
  res.json({ user: mapUserRow(row) });
});

router.get('/gemini-key', (req, res) => {
  const serverConfigured = hasGeminiKey();
  if (req.user && req.user.hasPersonalGeminiKey) {
    res.json({
      source: 'user',
      hasPersonalKey: true,
      serverConfigured,
      status: req.user.geminiKeyStatus,
      maskedKey: req.user.geminiKeyMask,
      errorMessage: req.user.geminiKeyError,
      checkedAt: req.user.geminiKeyCheckedAt,
      generateUrl: 'https://aistudio.google.com/apikey',
    });
    return;
  }

  res.json({
    source: serverConfigured ? 'server' : 'none',
    hasPersonalKey: false,
    serverConfigured,
    status: serverConfigured ? 'linked' : 'not_available',
    maskedKey: serverConfigured ? maskApiKey(config.geminiApiKey) : null,
    errorMessage: null,
    checkedAt: null,
    generateUrl: 'https://aistudio.google.com/apikey',
  });
});

router.put('/gemini-key', requireAuth, async (req, res) => {
  const parsed = geminiKeySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please paste a valid Gemini API key.' });
    return;
  }
  const apiKey = parsed.data.apiKey;
  const encrypted = encryptSecret(apiKey);
  const masked = maskApiKey(apiKey);
  const verification = await verifyGeminiApiKey(apiKey);

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET gemini_api_key_enc = ?, gemini_key_mask = ?, gemini_key_status = ?, gemini_key_error = ?, gemini_key_checked_at = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    encrypted,
    masked,
    verification.status,
    verification.errorMessage || null,
    verification.checkedAt,
    now,
    req.user!.id
  );

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user!.id);
  res.json({
    source: 'user',
    hasPersonalKey: true,
    serverConfigured: hasGeminiKey(),
    status: verification.status,
    maskedKey: masked,
    errorMessage: verification.errorMessage || null,
    checkedAt: verification.checkedAt,
    generateUrl: 'https://aistudio.google.com/apikey',
    user: mapUserRow(row),
  });
});

router.post('/gemini-key/test', requireAuth, async (req, res) => {
  const personalKey = getUserDecryptedGeminiKey(req.user!.id);
  if (!personalKey) {
    const serverConfigured = hasGeminiKey();
    if (!serverConfigured) {
      res.json({
        source: 'none',
        hasPersonalKey: false,
        serverConfigured: false,
        status: 'not_available',
        maskedKey: null,
        errorMessage: null,
        checkedAt: new Date().toISOString(),
        generateUrl: 'https://aistudio.google.com/apikey',
      });
      return;
    }
    const serverCheck = await verifyGeminiApiKey(config.geminiApiKey);
    res.json({
      source: 'server',
      hasPersonalKey: false,
      serverConfigured: true,
      status: serverCheck.status,
      maskedKey: maskApiKey(config.geminiApiKey),
      errorMessage: serverCheck.errorMessage || null,
      checkedAt: serverCheck.checkedAt,
      generateUrl: 'https://aistudio.google.com/apikey',
    });
    return;
  }

  const verification = await verifyGeminiApiKey(personalKey);
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET gemini_key_status = ?, gemini_key_error = ?, gemini_key_checked_at = ?, updated_at = ?
     WHERE id = ?`
  ).run(verification.status, verification.errorMessage || null, verification.checkedAt, now, req.user!.id);

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user!.id);
  res.json({
    source: 'user',
    hasPersonalKey: true,
    serverConfigured: hasGeminiKey(),
    status: verification.status,
    maskedKey: req.user!.geminiKeyMask,
    errorMessage: verification.errorMessage || null,
    checkedAt: verification.checkedAt,
    generateUrl: 'https://aistudio.google.com/apikey',
    user: mapUserRow(row),
  });
});

router.delete('/gemini-key', requireAuth, (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET gemini_api_key_enc = NULL, gemini_key_mask = NULL, gemini_key_status = 'not_available', gemini_key_error = NULL, gemini_key_checked_at = NULL, updated_at = ?
     WHERE id = ?`
  ).run(now, req.user!.id);

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user!.id);
  const serverConfigured = hasGeminiKey();
  res.json({
    source: serverConfigured ? 'server' : 'none',
    hasPersonalKey: false,
    serverConfigured,
    status: serverConfigured ? 'linked' : 'not_available',
    maskedKey: serverConfigured ? maskApiKey(config.geminiApiKey) : null,
    errorMessage: null,
    checkedAt: null,
    generateUrl: 'https://aistudio.google.com/apikey',
    user: mapUserRow(row),
  });
});

router.get('/export', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user!.id;
  const readings = db.prepare(`SELECT * FROM readings WHERE user_id = ? ORDER BY created_at DESC`).all(userId);
  const dreams = db.prepare(`SELECT * FROM dream_entries WHERE user_id = ? ORDER BY created_at DESC`).all(userId);
  res.setHeader('Content-Disposition', 'attachment; filename="arsha-vidya-my-data.json"');
  res.json({
    exportedAt: new Date().toISOString(),
    user: req.user,
    readings,
    dreamEntries: dreams,
  });
});

router.delete('/me', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user!.id;
  const uploads = db.prepare(`SELECT storage_path FROM uploads WHERE user_id = ?`).all(userId) as Array<{
    storage_path: string;
  }>;
  for (const u of uploads) {
    if (u.storage_path && fs.existsSync(u.storage_path)) {
      try {
        fs.unlinkSync(u.storage_path);
      } catch {
        // Ignore missing/locked files during cleanup
      }
    }
  }
  db.prepare(`DELETE FROM users WHERE id = ?`).run(userId);
  destroySession(req, res);
  res.json({ ok: true, deleted: true });
});

export default router;
