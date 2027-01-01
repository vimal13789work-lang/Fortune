import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server/app.js';

// Note: On serverless Vercel functions, local SQLite files live in ephemeral /tmp.
// For production persistence on Vercel, host the Express + SQLite backend on a persistent Node service
// (Render/Railway/Fly.io/Cloud Run volume) or migrate SQLite to a managed database such as Turso/libSQL.
let cachedApp: ReturnType<typeof createApp> | null = null;

function getApp() {
  if (!cachedApp) {
    cachedApp = createApp();
  }
  return cachedApp;
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = getApp();
    return app(req as any, res as any);
  } catch (err: any) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        error: `Backend initialization error: ${err?.message || 'Unknown error'}`,
      })
    );
  }
}
