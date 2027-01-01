import { apiUrl, detectBackendMode, readJsonResponse } from './api';
import { standaloneRuntime } from './standaloneRuntime';

/**
 * Genuine IndexedDB offline knowledge library store with:
 * - Chunked HTTP Range downloads when Express backend is active (pause, resume, retry)
 * - Direct local package chunking in Standalone Browser Mode (no backend server required)
 * - Percentage + byte progress callbacks
 * - SHA-256 verification via Web Crypto API
 * - Real offline lookup & delete
 */

export interface StoredLibraryRecord {
  engineId: string;
  version: string;
  sha256: string;
  verified: boolean;
  totalBytes: number;
  downloadedAt: string;
  pack: any;
}

export interface DownloadProgress {
  engineId: string;
  status: 'idle' | 'downloading' | 'paused' | 'verifying' | 'completed' | 'error';
  downloadedBytes: number;
  totalBytes: number;
  percent: number;
  error?: string;
}

const DB_NAME = 'arsha_vidya_libraries';
const STORE_NAME = 'packs';
const CHUNK_SIZE = 4096; // Intentional 4 KB chunks so progress, pause, and resume are visibly responsive and testable

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'engineId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB unavailable'));
  });
}

export async function getAllOfflineLibraries(): Promise<StoredLibraryRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result || []) as StoredLibraryRecord[]);
    req.onerror = () => reject(req.error);
  });
}

export async function getOfflineLibrary(engineId: string): Promise<StoredLibraryRecord | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(engineId);
    req.onsuccess = () => resolve((req.result as StoredLibraryRecord) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteOfflineLibrary(engineId: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(engineId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function saveOfflineLibrary(record: StoredLibraryRecord): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// In-memory resumable buffers while paused
interface ActiveDownloadState {
  chunks: Uint8Array[];
  downloadedBytes: number;
  totalBytes: number;
  expectedSha256: string;
  version: string;
  paused: boolean;
  standaloneSourceBytes?: Uint8Array;
}

const activeDownloads = new Map<string, ActiveDownloadState>();

export function pauseLibraryDownload(engineId: string) {
  const state = activeDownloads.get(engineId);
  if (state) state.paused = true;
}

export async function downloadLibraryWithRange(
  engineId: string,
  onProgress: (p: DownloadProgress) => void
): Promise<StoredLibraryRecord> {
  let state = activeDownloads.get(engineId);
  const mode = await detectBackendMode();

  if (!state) {
    if (mode === 'standalone') {
      const localPack = standaloneRuntime.getRawLibraryPack(engineId);
      if (!localPack) throw new Error('Library package not found.');
      state = {
        chunks: [],
        downloadedBytes: 0,
        totalBytes: localPack.totalBytes,
        expectedSha256: localPack.sha256,
        version: localPack.version,
        paused: false,
        standaloneSourceBytes: localPack.bytes,
      };
    } else {
      const manifestPath = `/api/libraries/${encodeURIComponent(engineId)}/manifest`;
      const manifestRes = await fetch(apiUrl(manifestPath), { credentials: 'include' });
      const manifest = await readJsonResponse<any>(manifestRes, manifestPath);
      state = {
        chunks: [],
        downloadedBytes: 0,
        totalBytes: Number(manifest.totalBytes),
        expectedSha256: String(manifest.sha256),
        version: String(manifest.version),
        paused: false,
      };
    }
    activeDownloads.set(engineId, state);
  } else {
    state.paused = false;
  }

  onProgress({
    engineId,
    status: 'downloading',
    downloadedBytes: state.downloadedBytes,
    totalBytes: state.totalBytes,
    percent: Math.round((state.downloadedBytes / Math.max(1, state.totalBytes)) * 100),
  });

  try {
    while (state.downloadedBytes < state.totalBytes) {
      if (state.paused) {
        onProgress({
          engineId,
          status: 'paused',
          downloadedBytes: state.downloadedBytes,
          totalBytes: state.totalBytes,
          percent: Math.round((state.downloadedBytes / Math.max(1, state.totalBytes)) * 100),
        });
        throw new Error('DOWNLOAD_PAUSED');
      }

      const start = state.downloadedBytes;
      const end = Math.min(start + CHUNK_SIZE - 1, state.totalBytes - 1);

      if (state.standaloneSourceBytes) {
        const slice = state.standaloneSourceBytes.slice(start, end + 1);
        state.chunks.push(slice);
        state.downloadedBytes += slice.byteLength;
      } else {
        const res = await fetch(apiUrl(`/api/libraries/${encodeURIComponent(engineId)}/download`), {
          credentials: 'include',
          headers: { Range: `bytes=${start}-${end}` },
        });

        if (res.status !== 206 && res.status !== 200) {
          throw new Error(`Chunk fetch failed (HTTP ${res.status}).`);
        }

        const buf = new Uint8Array(await res.arrayBuffer());
        if (res.status === 200) {
          state.chunks = [buf];
          state.downloadedBytes = buf.byteLength;
        } else {
          state.chunks.push(buf);
          state.downloadedBytes += buf.byteLength;
        }
      }

      onProgress({
        engineId,
        status: 'downloading',
        downloadedBytes: state.downloadedBytes,
        totalBytes: state.totalBytes,
        percent: Math.min(100, Math.round((state.downloadedBytes / Math.max(1, state.totalBytes)) * 100)),
      });

      // Short yield so UI renders smooth progress & pause click reacts instantaneously
      await new Promise((r) => setTimeout(r, 60));
    }

    onProgress({
      engineId,
      status: 'verifying',
      downloadedBytes: state.downloadedBytes,
      totalBytes: state.totalBytes,
      percent: 100,
    });

    const combined = new Uint8Array(state.downloadedBytes);
    let offset = 0;
    for (const chunk of state.chunks) {
      combined.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const actualSha256 = await sha256Hex(combined);
    const verified = actualSha256 === state.expectedSha256;
    if (!verified) {
      activeDownloads.delete(engineId);
      throw new Error('Integrity check failed: SHA-256 checksum mismatch.');
    }

    const decoded = new TextDecoder('utf-8').decode(combined);
    const pack = JSON.parse(decoded);

    const record: StoredLibraryRecord = {
      engineId,
      version: state.version,
      sha256: actualSha256,
      verified,
      totalBytes: combined.byteLength,
      downloadedAt: new Date().toISOString(),
      pack,
    };

    await saveOfflineLibrary(record);
    activeDownloads.delete(engineId);

    onProgress({
      engineId,
      status: 'completed',
      downloadedBytes: combined.byteLength,
      totalBytes: state.totalBytes,
      percent: 100,
    });

    return record;
  } catch (err: any) {
    if (err?.message === 'DOWNLOAD_PAUSED') throw err;
    onProgress({
      engineId,
      status: 'error',
      downloadedBytes: state.downloadedBytes,
      totalBytes: state.totalBytes,
      percent: Math.round((state.downloadedBytes / Math.max(1, state.totalBytes)) * 100),
      error: err?.message || 'Download interrupted.',
    });
    throw err;
  }
}

export function searchOfflinePack(record: StoredLibraryRecord, query: string) {
  const entries = Array.isArray(record.pack?.entries) ? record.pack.entries : [];
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((e: any) => {
    const hay = `${e.title || ''} ${e.titleHi || ''} ${e.content || ''} ${e.contentHi || ''} ${(e.tags || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}
