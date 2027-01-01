import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getDb } from './db.js';
import { config } from './config.js';
import { decryptSecret } from './crypto.js';

export type GeminiKeyStatus = 'linked' | 'not_available' | 'not_working';

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  language: 'en' | 'hi';
  theme: 'dark' | 'light';
  storeImagesConsent: boolean;
  modelTrainingConsent: boolean;
  hasPersonalGeminiKey: boolean;
  geminiKeyMask: string | null;
  geminiKeyStatus: GeminiKeyStatus;
  geminiKeyError: string | null;
  geminiKeyCheckedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
      sessionTokenHash?: string;
    }
  }
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

export function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function mapUserRow(row: any): PublicUser {
  const hasKey = Boolean(row.gemini_api_key_enc);
  const rawStatus = row.gemini_key_status;
  const status: GeminiKeyStatus =
    rawStatus === 'linked' || rawStatus === 'not_working' ? rawStatus : hasKey ? 'not_working' : 'not_available';
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    language: row.language === 'hi' ? 'hi' : 'en',
    theme: row.theme === 'light' ? 'light' : 'dark',
    storeImagesConsent: Boolean(row.store_images_consent),
    modelTrainingConsent: Boolean(row.model_training_consent),
    hasPersonalGeminiKey: hasKey,
    geminiKeyMask: row.gemini_key_mask || null,
    geminiKeyStatus: status,
    geminiKeyError: row.gemini_key_error || null,
    geminiKeyCheckedAt: row.gemini_key_checked_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getUserDecryptedGeminiKey(userId: string): string | null {
  try {
    const db = getDb();
    const row = db
      .prepare(`SELECT gemini_api_key_enc FROM users WHERE id = ?`)
      .get(userId) as { gemini_api_key_enc?: string | null } | undefined;
    if (!row?.gemini_api_key_enc) return null;
    return decryptSecret(row.gemini_api_key_enc);
  } catch {
    return null;
  }
}

export function createSession(userId: string, res: Response): string {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + config.sessionTtlMs);

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, tokenHash, expires.toISOString(), now.toISOString());

  res.cookie(config.cookieName, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    maxAge: config.sessionTtlMs,
    path: '/',
  });

  return tokenHash;
}

export function destroySession(req: Request, res: Response) {
  const rawToken = req.cookies?.[config.cookieName];
  if (rawToken) {
    const db = getDb();
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(String(rawToken)));
  }
  res.clearCookie(config.cookieName, { path: '/' });
}

export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const rawToken = req.cookies?.[config.cookieName];
  if (!rawToken || typeof rawToken !== 'string') {
    return next();
  }
  try {
    const db = getDb();
    const tokenHash = hashToken(rawToken);
    const row = db
      .prepare(
        `SELECT u.*, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?`
      )
      .get(tokenHash) as any;

    if (!row) return next();
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
      return next();
    }
    req.user = mapUserRow(row);
    req.sessionTokenHash = tokenHash;
  } catch {
    // Do not crash on cookie read error
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  next();
}
