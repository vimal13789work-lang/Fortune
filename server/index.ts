import { createApp } from './app.js';
import { config, hasGeminiKey } from './config.js';

const app = createApp();

app.listen(config.port, '0.0.0.0', () => {
  console.log(
    `Arsha Vidya backend listening on http://localhost:${config.port} | Gemini key: ${
      hasGeminiKey() ? 'configured' : 'not set (knowledge-grounded mode)'
    }`
  );
});
