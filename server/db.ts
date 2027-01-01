import Database from 'better-sqlite3';
import { config, ensureDirectories } from './config.js';

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  ensureDirectories();
  const db = new Database(config.sqlitePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initSchema(db);
  dbInstance = db;
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      theme TEXT NOT NULL DEFAULT 'dark',
      store_images_consent INTEGER NOT NULL DEFAULT 0,
      model_training_consent INTEGER NOT NULL DEFAULT 0,
      gemini_api_key_enc TEXT,
      gemini_key_mask TEXT,
      gemini_key_status TEXT NOT NULL DEFAULT 'not_available',
      gemini_key_error TEXT,
      gemini_key_checked_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS readings (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      engine_id TEXT NOT NULL,
      engine_version TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      depth TEXT NOT NULL DEFAULT 'detailed',
      title TEXT NOT NULL,
      input_summary_json TEXT NOT NULL,
      report_json TEXT NOT NULL,
      ai_mode TEXT NOT NULL,
      saved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_readings_user ON readings(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_readings_engine ON readings(engine_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS dream_entries (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      reading_id TEXT,
      language TEXT NOT NULL DEFAULT 'en',
      title TEXT NOT NULL,
      narrative TEXT NOT NULL,
      symbols_json TEXT NOT NULL,
      emotional_tone TEXT,
      dream_time TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reading_id) REFERENCES readings(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_dreams_user ON dream_entries(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS uploads (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      engine_id TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      storage_path TEXT NOT NULL,
      sha256 TEXT NOT NULL,
      angle_label TEXT,
      quality_json TEXT,
      consent_given INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS engine_registry_log (
      engine_id TEXT PRIMARY KEY,
      version TEXT NOT NULL,
      status TEXT NOT NULL,
      indexed_documents INTEGER NOT NULL,
      pages_processed INTEGER NOT NULL,
      last_updated TEXT NOT NULL
    );
  `);

  // Safe idempotent migration for pre-existing SQLite DB files
  const cols = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>;
  const existing = new Set(cols.map((c) => c.name));
  const additions: Array<[string, string]> = [
    ['gemini_api_key_enc', 'TEXT'],
    ['gemini_key_mask', 'TEXT'],
    ['gemini_key_status', "TEXT NOT NULL DEFAULT 'not_available'"],
    ['gemini_key_error', 'TEXT'],
    ['gemini_key_checked_at', 'TEXT'],
  ];
  for (const [colName, colDef] of additions) {
    if (!existing.has(colName)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${colName} ${colDef}`);
    }
  }
}
