import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import crypto from 'node:crypto';

// Lightweight .env loader (no external dotenv dependency needed)
function loadDotEnv() {
  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore read-only or missing .env in serverless runtimes
  }
}

loadDotEnv();

export const isServerless = Boolean(
  process.env.VERCEL === '1' ||
    process.env.VERCEL === 'true' ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NETLIFY
);

export function resolveDataDir(env: NodeJS.ProcessEnv = process.env): string {
  const serverless = Boolean(
    env.VERCEL === '1' ||
      env.VERCEL === 'true' ||
      env.AWS_LAMBDA_FUNCTION_NAME ||
      env.NETLIFY
  );
  return serverless
    ? path.join(os.tmpdir(), 'arsha-vidya-data')
    : path.resolve(process.cwd(), 'data');
}

const dataDir = resolveDataDir();

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isServerless,
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  sqlitePath: process.env.SQLITE_PATH || path.join(dataDir, 'fortune.sqlite'),
  storageDir: process.env.STORAGE_DIR || path.join(dataDir, 'uploads'),
  librariesDir: path.join(dataDir, 'libraries'),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  allowedOrigin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173',
  cookieName: 'arsha_session',
  sessionTtlMs: 1000 * 60 * 60 * 24 * 14, // 14 days
  maxUploadBytes: 8 * 1024 * 1024, // 8 MB per image/frame
};

export function hasGeminiKey(): boolean {
  return config.geminiApiKey.length > 0;
}

export function ensureDirectories() {
  for (const dir of [path.dirname(config.sqlitePath), config.storageDir, config.librariesDir]) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      // Avoid crashing on read-only filesystems during cold start
    }
  }
}
