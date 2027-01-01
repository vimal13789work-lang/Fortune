import { createApp } from '../server/app.js';

// Note: On serverless Vercel functions, local SQLite files are ephemeral.
// For production persistence on Vercel, host the Express + SQLite backend on a persistent Node service
// (Render/Railway/Fly.io/Cloud Run volume) or migrate SQLite to a managed database such as Turso/libSQL.
const app = createApp();
export default app;
