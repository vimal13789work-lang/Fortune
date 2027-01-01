import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { attachUser } from './auth.js';
import { syncEngineRegistryToDb } from './engines/registry.js';
import authRoutes from './routes/auth.js';
import engineRoutes from './routes/engines.js';
import readingRoutes from './routes/readings.js';
import libraryRoutes from './routes/libraries.js';
import uploadRoutes from './routes/uploads.js';
import healthRoutes from './routes/health.js';
import { config } from './config.js';

export function createApp() {
  const app = express();

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // CORS only when ALLOWED_ORIGIN is explicitly cross-origin
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (origin === config.allowedOrigin || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range, Authorization');
      res.setHeader(
        'Access-Control-Expose-Headers',
        'Content-Range, Accept-Ranges, Content-Length, ETag, X-Content-SHA256, X-Total-Bytes, X-Library-Version'
      );
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(cookieParser());
  app.use(express.json({ limit: '18mb' }));
  app.use(attachUser);

  // Sync Engine Registry metadata into SQLite
  syncEngineRegistryToDb();

  // API routes
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/engines', engineRoutes);
  app.use('/api/readings', readingRoutes);
  app.use('/api/libraries', libraryRoutes);
  app.use('/api/uploads', uploadRoutes);

  // Return 404 JSON for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built frontend static files in production
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Central error handler
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = err?.status || 500;
    res.status(status).json({
      error: err?.message || 'Unexpected server error.',
    });
  });

  return app;
}
