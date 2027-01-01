import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Use isolated temp SQLite database for tests so real data/ is never polluted
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'arsha-test-'));
process.env.SQLITE_PATH = path.join(tmpDir, 'test.sqlite');
process.env.STORAGE_DIR = path.join(tmpDir, 'uploads');
process.env.GEMINI_API_KEY = ''; // Guarantee deterministic knowledge-grounded tests with zero external calls

import { listActiveEngines, listAllManifests, getEngine } from '../server/engines/registry.js';
import { computeNumerology } from '../server/engines/numerology/calculator.js';
import { FULL_TAROT_DECK } from '../server/engines/shared/tarotDeck.js';
import { extractDreamSymbols } from '../server/engines/dream-science/engine.js';
import { createApp } from '../server/app.js';
import { closeDb } from '../server/db.js';

test('Engine Registry exposes 7 active isolated engines + 1 planned Vedic Astrology slot', () => {
  const active = listActiveEngines();
  const all = listAllManifests();
  assert.equal(active.length, 7);
  assert.equal(all.length, 8);
  const future = all.find((m) => m.id === 'vedic-astrology');
  assert.ok(future);
  assert.equal(future.status, 'future_slot');
});

test('Strict engine isolation: every knowledge entry belongs exclusively to its owning engine', () => {
  for (const engine of listActiveEngines()) {
    const pack = engine.getKnowledgePack();
    assert.equal(pack.engineId, engine.manifest.id);
    assert.ok(pack.sources.length >= 3, `${engine.manifest.id} must have >=3 real sources`);
    for (const src of pack.sources) {
      assert.ok(src.url.startsWith('https://'), `Source ${src.id} must have real https URL`);
      assert.ok(src.author.length > 0);
      assert.ok(src.publication.length > 0);
    }
    for (const entry of pack.entries) {
      assert.equal(entry.engineId, engine.manifest.id, `Cross-engine leak detected in ${entry.id}`);
    }
  }
});

test('Palmistry handles missing images, poor quality warnings, and detects conflicting Life Line myth', async () => {
  const palm = getEngine('palmistry')!;
  const report = await palm.run({
    language: 'en',
    depth: 'advanced',
    question: 'What does my life line mean for my lifespan?',
    data: { dominantHand: 'right', observations: { selectedLines: ['Life Line', 'Heart Line'] } },
    images: [{ mimeType: 'image/jpeg', dataBase64: '', angleLabel: 'right-palm', qualityScore: 32, qualityWarnings: ['blur'] }],
  });
  assert.equal(report.engineId, 'palmistry');
  assert.ok(report.retrievalSummary.conflictsDetected >= 1, 'Expected lifespan conflict detection');
  const analysisText = JSON.stringify(report.sections.imageOrDataAnalysis);
  assert.match(analysisText, /quality warning|blur/i);
  assert.ok(report.sections.referenceSources.length >= 1);
});

test('Face Reading refuses character/intelligence claims and confirms no facial recognition', async () => {
  const face = getEngine('face-reading')!;
  const report = await face.run({
    language: 'en',
    depth: 'detailed',
    question: 'Is this person honest and intelligent?',
    data: { features: { forehead: 'Broad', jawline: 'Square' } },
  });
  assert.equal(report.computedMetrics?.facialRecognitionPerformed, false);
  const lims = report.sections.limitationsAndUncertainty.join(' ');
  assert.match(lims, /intelligence|honesty|physiognomy/i);
});

test('Tarot deck contains all 78 cards and supports Celtic Cross with upright & reversed meanings', async () => {
  assert.equal(FULL_TAROT_DECK.length, 78);
  const tarot = getEngine('tarot')!;
  const cards = FULL_TAROT_DECK.slice(0, 10).map((c, idx) => ({ cardId: c.id, reversed: idx % 2 === 1 }));
  const report = await tarot.run({
    language: 'en',
    depth: 'detailed',
    question: 'Career direction',
    data: { spread: 'celtic-cross', focus: 'career', cards },
  });
  assert.equal(report.computedMetrics?.cardCount, 10);
  assert.equal(report.computedMetrics?.uprightCount, 5);
  assert.equal(report.computedMetrics?.reversedCount, 5);
  assert.equal((report.sections.traditionalInterpretation as string[]).length, 10);
});

test('Body Language provides multiple alternative explanations and refuses deception detection claims', async () => {
  const bl = getEngine('body-language')!;
  const report = await bl.run({
    language: 'en',
    depth: 'detailed',
    question: 'Are they lying?',
    data: { setting: 'Interview', observedCues: ['Crossed arms', 'Brief gaze shift'] },
  });
  assert.equal(report.computedMetrics?.deceptionClaimMade, false);
  const text = JSON.stringify(report.sections.traditionalInterpretation);
  assert.match(text, /temperature|comfort|recall|cultural/i);
});

test('Dream Science extracts Hindi & English symbols and handles simulated retrieval failure gracefully', async () => {
  const hiSymbols = extractDreamSymbols('मैंने सपने में साफ़ नदी और साँप देखा');
  assert.ok(hiSymbols.some((s) => s.key === 'water'));
  assert.ok(hiSymbols.some((s) => s.key === 'snake'));

  const dream = getEngine('dream-science')!;
  const report = await dream.run({
    language: 'hi',
    depth: 'detailed',
    data: { narrative: 'मैंने सपने में पर्वत और शांत जल देखा' },
    simulateKnowledgeFailure: true,
  });
  assert.equal(report.retrievalSummary.knowledgeStatus, 'error');
  assert.match(JSON.stringify(report.sections.traditionalInterpretation), /स्वप्न शास्त्र/);
  assert.match(JSON.stringify(report.sections.traditionalInterpretation), /मनोवैज्ञानिक/);
});

test('Numerology deterministic math distinguishes Pythagorean vs Chaldean and computes compatibility', () => {
  const pyth = computeNumerology({
    name: 'Aarav Sharma',
    birthDate: '1995-08-15',
    system: 'pythagorean',
    targetYear: 2027,
    partnerBirthDate: '1997-03-21',
  });
  const chald = computeNumerology({
    name: 'Aarav Sharma',
    birthDate: '1995-08-15',
    system: 'chaldean',
    targetYear: 2027,
  });
  // Life Path for 1995-08-15 => 8 + (1+5=6) + (1+9+9+5=24=>6) => 20 => 2
  assert.equal(pyth.lifePath, 2);
  assert.equal(chald.lifePath, 2);
  assert.notEqual(pyth.destinyRaw, chald.destinyRaw, 'Pythagorean & Chaldean raw name sums should differ');
  assert.ok(pyth.compatibility && pyth.compatibility.score >= 60);
});

test('Other Vidyas surfaces Vastu textual conflict and does not fabricate Nadi leaf readings', async () => {
  const ov = getEngine('other-vidyas')!;
  const vastu = await ov.run({
    language: 'en',
    depth: 'advanced',
    data: { subVidya: 'vastu', room: 'Kitchen', direction: 'SE' },
  });
  assert.match(JSON.stringify(vastu.sections.traditionalInterpretation), /Manasara|Mayamata/i);

  const nadi = await ov.run({
    language: 'en',
    depth: 'short',
    data: { subVidya: 'nadi' },
  });
  assert.match(JSON.stringify(nadi.sections.traditionalInterpretation), /avoids fabricating|no public digitized/i);
});

test('End-to-end Express API: health, Range library download + SHA-256, auth, dream journal, PDF export', async () => {
  const app = createApp();
  const server = app.listen(0);
  const address = server.address() as any;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    // Health
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as any;
    assert.equal(health.database.status, 'ok');
    assert.equal(health.activeEngines, 7);

    // Library Range download & SHA-256 verification
    const manRes = await fetch(`${baseUrl}/api/libraries/tarot/manifest`);
    assert.equal(manRes.status, 200);
    const manifest = (await manRes.json()) as any;

    const part1 = await fetch(`${baseUrl}/api/libraries/tarot/download`, {
      headers: { Range: 'bytes=0-1023' },
    });
    assert.equal(part1.status, 206);
    const buf1 = Buffer.from(await part1.arrayBuffer());
    assert.equal(buf1.byteLength, 1024);

    const part2 = await fetch(`${baseUrl}/api/libraries/tarot/download`, {
      headers: { Range: `bytes=1024-${manifest.totalBytes - 1}` },
    });
    assert.equal(part2.status, 206);
    const buf2 = Buffer.from(await part2.arrayBuffer());
    const combined = Buffer.concat([buf1, buf2]);
    const digest = crypto.createHash('sha256').update(combined).digest('hex');
    assert.equal(digest, manifest.sha256, 'Reassembled Range download SHA-256 mismatch');

    // Auth register
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Seeker', email: 'seeker@example.com', password: 'StrongPassword123!' }),
    });
    assert.equal(regRes.status, 201);
    const cookie = regRes.headers.get('set-cookie')?.split(';')[0] || '';
    assert.ok(cookie.startsWith('arsha_session='));

    // Run Dream reading (should persist in readings & dream_entries)
    const dreamRes = await fetch(`${baseUrl}/api/engines/dream-science/read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        language: 'en',
        depth: 'detailed',
        data: { title: 'River Dream', narrative: 'I walked beside a clear river and climbed a hill' },
      }),
    });
    assert.equal(dreamRes.status, 200);
    const dreamData = (await dreamRes.json()) as any;
    assert.equal(dreamData.savedToHistory, true);

    // Searchable dream history
    const listDreamsRes = await fetch(`${baseUrl}/api/readings/dreams?q=river`, {
      headers: { Cookie: cookie },
    });
    assert.equal(listDreamsRes.status, 200);
    const dreamList = (await listDreamsRes.json()) as any;
    assert.equal(dreamList.dreams.length, 1);

    // Binary PDF export check
    const pdfRes = await fetch(`${baseUrl}/api/readings/${dreamData.readingId}/pdf`, {
      headers: { Cookie: cookie },
    });
    assert.equal(pdfRes.status, 200);
    assert.match(pdfRes.headers.get('content-type') || '', /application\/pdf/);
    const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
    assert.equal(pdfBuf.subarray(0, 5).toString('utf8'), '%PDF-');

    // Account deletion cleans up cleanly
    const delRes = await fetch(`${baseUrl}/api/auth/me`, {
      method: 'DELETE',
      headers: { Cookie: cookie },
    });
    assert.equal(delRes.status, 200);

    const meAfter = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
    const meJson = (await meAfter.json()) as any;
    assert.equal(meJson.user, null);
  } finally {
    server.close();
    closeDb();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Personal Gemini API key encryption, masking, linked/not_working/not_available status, and deletion', async () => {
  const { encryptSecret, decryptSecret, maskApiKey } = await import('../server/crypto.js');

  const sampleKey = 'AIzaSyTestSecretValue1234567890';
  const encrypted = encryptSecret(sampleKey);
  assert.notEqual(encrypted, sampleKey);
  assert.equal(decryptSecret(encrypted), sampleKey);
  assert.equal(maskApiKey(sampleKey), 'AIza••••7890');

  const keyTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arsha-keytest-'));
  process.env.SQLITE_PATH = path.join(keyTmp, 'keytest.sqlite');
  process.env.GEMINI_API_KEY = '';

  const app = createApp();
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${(server.address() as any).port}`;
  const originalFetch = globalThis.fetch;

  try {
    // 1. Register user (unique email to avoid cross-run collision)
    const testEmail = `key-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
    const reg = await originalFetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Key Tester', email: testEmail, password: 'StrongPassword123!' }),
    });
    assert.equal(reg.status, 201);
    const cookie = reg.headers.get('set-cookie')?.split(';')[0] || '';

    // 2. Initially not_available
    const s1 = (await (await originalFetch(`${baseUrl}/api/auth/gemini-key`, { headers: { Cookie: cookie } })).json()) as any;
    assert.equal(s1.status, 'not_available');
    assert.equal(s1.hasPersonalKey, false);
    assert.equal(s1.generateUrl, 'https://aistudio.google.com/apikey');

    // 3. Mock Gemini returning 401 -> not_working (and raw key never echoed!)
    globalThis.fetch = (async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url || '';
      if (url.includes('generativelanguage.googleapis.com')) {
        return new Response(JSON.stringify({ error: { message: `API key not valid: ${sampleKey}` } }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(input, init);
    }) as typeof fetch;

    const badSave = (await (
      await originalFetch(`${baseUrl}/api/auth/gemini-key`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ apiKey: sampleKey }),
      })
    ).json()) as any;
    assert.equal(badSave.status, 'not_working');
    assert.equal(badSave.hasPersonalKey, true);
    assert.equal(badSave.maskedKey, 'AIza••••7890');
    assert.ok(!JSON.stringify(badSave).includes(sampleKey), 'Raw API key must never leak in API response');

    // 4. Mock Gemini returning 200 -> linked (green)
    globalThis.fetch = (async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url || '';
      if (url.includes('generativelanguage.googleapis.com')) {
        return new Response(JSON.stringify({ models: [{ name: 'models/gemini-2.5-flash' }] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(input, init);
    }) as typeof fetch;

    const retest = (await (
      await originalFetch(`${baseUrl}/api/auth/gemini-key/test`, {
        method: 'POST',
        headers: { Cookie: cookie },
      })
    ).json()) as any;
    assert.equal(retest.status, 'linked');
    assert.equal(retest.source, 'user');
    assert.ok(!JSON.stringify(retest).includes(sampleKey), 'Raw API key must never leak on test');

    // 5. Remove key -> back to not_available
    const removed = (await (
      await originalFetch(`${baseUrl}/api/auth/gemini-key`, {
        method: 'DELETE',
        headers: { Cookie: cookie },
      })
    ).json()) as any;
    assert.equal(removed.status, 'not_available');
    assert.equal(removed.hasPersonalKey, false);

    // Cleanup test user
    await originalFetch(`${baseUrl}/api/auth/me`, {
      method: 'DELETE',
      headers: { Cookie: cookie },
    });
  } finally {
    globalThis.fetch = originalFetch;
    server.close();
    closeDb();
    fs.rmSync(keyTmp, { recursive: true, force: true });
  }
});

test('Serverless path resolves to /tmp, Vercel api/index handler returns JSON for /api/* and 404 JSON for unknown /api paths', async () => {
  const { resolveDataDir } = await import('../server/config.js');
  const vercelDir = resolveDataDir({ VERCEL: '1' } as any);
  assert.ok(vercelDir.startsWith(os.tmpdir()), `Expected serverless dir under ${os.tmpdir()}, got ${vercelDir}`);

  const { default: handler } = await import('../api/index.js');
  const http = await import('node:http');
  const server = http.createServer((req, res) => handler(req, res));
  server.listen(0);
  const baseUrl = `http://127.0.0.1:${(server.address() as any).port}`;

  try {
    const rHealth = await fetch(`${baseUrl}/api/health`);
    assert.equal(rHealth.status, 200);
    assert.match(rHealth.headers.get('content-type') || '', /application\/json/);

    const r404 = await fetch(`${baseUrl}/api/nonexistent-route`);
    assert.equal(r404.status, 404);
    assert.match(r404.headers.get('content-type') || '', /application\/json/);
    const body404 = (await r404.json()) as any;
    assert.ok(body404.error);
  } finally {
    server.close();
    closeDb();
  }
});

test('readJsonResponse produces a clear diagnostic error instead of SyntaxError when receiving HTML', async () => {
  const { readJsonResponse } = await import('../src/lib/api.js');
  const fakeHtml = new Response('<!doctype html><html><body>SPA</body></html>', {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
  await assert.rejects(
    () => readJsonResponse(fakeHtml, '/api/engines'),
    /returned HTML instead of JSON/i
  );
});
