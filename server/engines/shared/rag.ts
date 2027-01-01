import crypto from 'node:crypto';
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

export function computePackSha256(pack: EngineKnowledgePack): string {
  const canonical = JSON.stringify(pack);
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

export function computePackSizeBytes(pack: EngineKnowledgePack): number {
  return Buffer.byteLength(JSON.stringify(pack), 'utf8');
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
        // Soft prefix match for morphological variants (e.g., palm/palmistry, dream/dreams)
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

      // Boost direct tag matches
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

    // Ensure at least core methodology/historical entries if query was esoteric or sparse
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
