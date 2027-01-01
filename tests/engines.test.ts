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
