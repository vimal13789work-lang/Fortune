import type { EngineKnowledgePack, RetrievalHit, RetrievalResult, SourceRef } from '../types.js';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'of', 'in', 'to', 'for', 'and', 'or', 'on', 'with', 'at', 'by', 'from', 'is', 'are', 'was',
  'were', 'be', 'been', 'this', 'that', 'it', 'as', 'about', 'what', 'my', 'me', 'i', 'how', 'can', 'will',
  'का', 'की', 'के', 'में', 'है', 'हैं', 'और', 'को', 'से', 'पर', 'एक', 'यह', 'वह', 'क्या', 'मेरा', 'मेरी',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((tok) => tok.length >= 2 && !STOPWORDS.has(tok));
}

// Compact pure-JS SHA-256 so engine knowledge packs produce identical checksums in Node.js and browsers
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export function computePackSha256(pack: EngineKnowledgePack): string {
  return sha256HexSync(JSON.stringify(pack));
}

export function computePackSizeBytes(pack: EngineKnowledgePack): number {
  return new TextEncoder().encode(JSON.stringify(pack)).byteLength;
}

/**
 * Isolated per-engine BM25-style lexical retriever.
 * Guarantees zero cross-discipline contamination by operating strictly
 * on the single EngineKnowledgePack passed by its owning engine.
 */
export function retrieveFromPack(
  pack: EngineKnowledgePack,
  query: string,
  limit = 6
): RetrievalResult {
  try {
    if (!pack || !Array.isArray(pack.entries)) {
      return {
        engineId: pack?.engineId || 'unknown',
        query,
        hits: [],
        conflictsDetected: [],
        sourcesUsed: [],
        status: 'error',
        errorMessage: 'Knowledge pack is malformed or unavailable.',
      };
    }

    const qTokens = Array.from(new Set(tokenize(query)));
    const docs = pack.entries.filter((e) => e.engineId === pack.engineId);

    if (qTokens.length === 0) {
      const topEntries = docs.slice(0, Math.min(limit, docs.length));
      const hits: RetrievalHit[] = topEntries.map((entry) => ({
        entry,
        score: 1,
        matchedTerms: [],
      }));
      const sourceIds = new Set(hits.flatMap((h) => h.entry.sourceIds));
      const sourcesUsed: SourceRef[] = pack.sources.filter((s) => sourceIds.has(s.id));
      return {
        engineId: pack.engineId,
        query,
        hits,
        conflictsDetected: detectConflicts(hits, pack),
        sourcesUsed: sourcesUsed.length > 0 ? sourcesUsed : pack.sources.slice(0, 4),
        status: hits.length > 0 ? 'ok' : 'empty',
      };
    }

    const df = new Map<string, number>();
    const docTokenMaps = docs.map((entry) => {
      const text = [
        entry.topic,
        entry.title,
        entry.titleHi,
        entry.content,
        entry.contentHi,
        entry.tags.join(' '),
      ].join(' ');
      const tokens = tokenize(text);
      const tf = new Map<string, number>();
      for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
      for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
      return { entry, tf, len: tokens.length || 1 };
    });

    const avgLen =
      docTokenMaps.reduce((sum, d) => sum + d.len, 0) / Math.max(1, docTokenMaps.length);
    const k1 = 1.4;
    const b = 0.75;
    const N = Math.max(1, docs.length);

    const scored: RetrievalHit[] = [];
    for (const d of docTokenMaps) {
      let score = 0;
      const matched: string[] = [];
      for (const term of qTokens) {
        let freq = d.tf.get(term) || 0;
        if (freq === 0 && term.length >= 4) {
          for (const [dt, count] of d.tf.entries()) {
            if (dt.startsWith(term.slice(0, 4))) {
              freq += count * 0.5;
            }
          }
        }
        if (freq <= 0) continue;
        matched.push(term);
        const docFreq = df.get(term) || 1;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        const denom = freq + k1 * (1 - b + b * (d.len / avgLen));
        score += idf * ((freq * (k1 + 1)) / denom);
      }

      for (const tag of d.entry.tags) {
        const tl = tag.toLowerCase();
        if (qTokens.some((q) => tl.includes(q) || q.includes(tl))) {
          score += 0.6;
          if (!matched.includes(tag)) matched.push(tag);
        }
      }

      if (score > 0) {
        scored.push({
          entry: d.entry,
          score: Number(score.toFixed(3)),
          matchedTerms: matched.slice(0, 8),
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const hits = scored.slice(0, limit);

    if (hits.length === 0 && docs.length > 0) {
      for (const entry of docs.slice(0, Math.min(3, limit))) {
        hits.push({ entry, score: 0.25, matchedTerms: [] });
      }
    }

    const sourceIds = new Set(hits.flatMap((h) => h.entry.sourceIds));
    const sourcesUsed = pack.sources.filter((s) => sourceIds.has(s.id));

    return {
      engineId: pack.engineId,
      query,
      hits,
      conflictsDetected: detectConflicts(hits, pack),
      sourcesUsed: sourcesUsed.length > 0 ? sourcesUsed : pack.sources,
      status: hits.length > 0 ? 'ok' : 'empty',
    };
  } catch (err: any) {
    return {
      engineId: pack?.engineId || 'unknown',
      query,
      hits: [],
      conflictsDetected: [],
      sourcesUsed: [],
      status: 'error',
      errorMessage: err?.message || 'Knowledge retrieval failed.',
    };
  }
}

function detectConflicts(hits: RetrievalHit[], pack: EngineKnowledgePack) {
  const conflicts: Array<{ entryId: string; conflictsWithId: string; note: string }> = [];
  const seen = new Set<string>();
  const hitIds = new Set(hits.map((h) => h.entry.id));

  for (const hit of hits) {
    const refs = hit.entry.conflictsWith || [];
    for (const targetId of refs) {
      const pairKey = [hit.entry.id, targetId].sort().join('::');
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      const other = pack.entries.find((e) => e.id === targetId);
      if (other) {
        conflicts.push({
          entryId: hit.entry.id,
          conflictsWithId: targetId,
          note: hitIds.has(targetId)
            ? `Conflicting traditions present in retrieved sources: "${hit.entry.title}" vs "${other.title}".`
            : `Note: "${hit.entry.title}" differs from another documented tradition ("${other.title}").`,
        });
      }
    }
  }
  return conflicts;
}
