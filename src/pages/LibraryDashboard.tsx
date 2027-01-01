import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  HardDrive,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Language, LibrarySummary } from '../types';
import {
  deleteOfflineLibrary,
  downloadLibraryWithRange,
  getAllOfflineLibraries,
  pauseLibraryDownload,
  searchOfflinePack,
  type DownloadProgress,
  type StoredLibraryRecord,
} from '../lib/libraryStore';

interface LibraryDashboardProps {
  libraries: LibrarySummary[];
  language: Language;
  onOfflineChanged: (offlineIds: Set<string>) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const LibraryDashboard: React.FC<LibraryDashboardProps> = ({
  libraries,
  language,
  onOfflineChanged,
}) => {
  const [mode, setMode] = useState<'online' | 'download'>('download');
  const [offlineMap, setOfflineMap] = useState<Map<string, StoredLibraryRecord>>(new Map());
  const [progressMap, setProgressMap] = useState<Map<string, DownloadProgress>>(new Map());
  const [activeSearchEngine, setActiveSearchEngine] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshOffline = async () => {
    try {
      const records = await getAllOfflineLibraries();
      const map = new Map<string, StoredLibraryRecord>();
      for (const r of records) map.set(r.engineId, r);
      setOfflineMap(map);
      onOfflineChanged(new Set(map.keys()));
    } catch {
      // IndexedDB unavailable in private sandboxed contexts
    }
  };

  useEffect(() => {
    refreshOffline();
  }, []);

  const updateProgress = (p: DownloadProgress) => {
    setProgressMap((prev) => {
      const next = new Map(prev);
      next.set(p.engineId, p);
      return next;
    });
  };

  const handleStartOrResume = async (engineId: string) => {
    try {
      await downloadLibraryWithRange(engineId, updateProgress);
      await refreshOffline();
    } catch (err: any) {
      if (err?.message === 'DOWNLOAD_PAUSED') return;
    }
  };

  const handlePause = (engineId: string) => {
    pauseLibraryDownload(engineId);
  };

  const handleDelete = async (engineId: string) => {
    await deleteOfflineLibrary(engineId);
    setProgressMap((prev) => {
      const next = new Map(prev);
      next.delete(engineId);
      return next;
    });
    if (activeSearchEngine === engineId) setActiveSearchEngine(null);
    await refreshOffline();
  };

  const inspectedRecord = activeSearchEngine ? offlineMap.get(activeSearchEngine) : null;
  const searchHits = inspectedRecord ? searchOfflinePack(inspectedRecord, searchQuery) : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {language === 'hi' ? 'सत्यापित शोध संग्रह' : 'Verified Knowledge Repositories'}
          </div>
          <h1 className="font-display text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {language === 'hi' ? 'ज्ञान पुस्तकालय डैशबोर्ड' : 'Knowledge Library Dashboard'}
          </h1>
          <p className="text-sm max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            {language === 'hi'
              ? 'ऑनलाइन मोड में ज्ञान तुरंत प्राप्त करें या ऑफ़लाइन मोड में वास्तविक HTTP Range डाउनलोड, SHA-256 जाँच और IndexedDB स्टोरेज के साथ पैकेज सहेजें।'
              : 'Use Online Mode to stay lightweight, or download real knowledge packages into browser IndexedDB using resumable HTTP Range transfers with SHA-256 integrity checks.'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          <button
            id="lib-mode-online"
            onClick={() => setMode('online')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              background: mode === 'online' ? 'var(--accent-gold-soft)' : 'transparent',
              color: mode === 'online' ? 'var(--accent-gold-bright)' : 'var(--text-secondary)',
            }}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'ऑनलाइन मोड' : 'Online Mode'}</span>
          </button>
          <button
            id="lib-mode-download"
            onClick={() => setMode('download')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              background: mode === 'download' ? 'var(--accent-gold-soft)' : 'transparent',
              color: mode === 'download' ? 'var(--accent-gold-bright)' : 'var(--text-secondary)',
            }}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'डाउनलोड मोड' : 'Download Library Mode'}</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {libraries.map((lib) => {
          const stored = offlineMap.get(lib.engineId);
          const prog = progressMap.get(lib.engineId);
          const isDownloading = prog?.status === 'downloading' || prog?.status === 'verifying';
          const isPaused = prog?.status === 'paused';
          const isError = prog?.status === 'error';

          return (
            <div key={lib.engineId} className="surface-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--accent-gold)' }}>
                    Engine {lib.engineNumber} · v{lib.version}
                  </div>
                  <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {language === 'hi' ? lib.engineNameHi : lib.engineName}
                  </h2>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'hi' ? lib.historicalOriginSummaryHi : lib.historicalOriginSummary}
                  </p>
                </div>

                {stored ? (
                  <span
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold"
                    style={{ background: 'rgba(46,168,127,0.16)', color: 'var(--accent-emerald)' }}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    SHA-256 Verified
                  </span>
                ) : (
                  <span
                    className="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold"
                    style={{ background: 'var(--accent-gold-soft)', color: 'var(--text-secondary)' }}
                  >
                    {mode === 'online' ? 'Online Only' : 'Not Downloaded'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-lg p-2.5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sources</div>
                  <div className="font-semibold">{lib.sourceCount}</div>
                </div>
                <div className="rounded-lg p-2.5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Indexed Docs</div>
                  <div className="font-semibold">{lib.indexedDocuments}</div>
                </div>
                <div className="rounded-lg p-2.5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Pages</div>
                  <div className="font-semibold">{lib.pagesProcessed}</div>
                </div>
                <div className="rounded-lg p-2.5" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Package Size</div>
                  <div className="font-semibold">{formatBytes(lib.totalBytes)}</div>
                </div>
              </div>

              <div className="text-[11px] flex flex-wrap items-center gap-x-4 gap-y-1" style={{ color: 'var(--text-muted)' }}>
                <span>Updated: {lib.lastUpdated}</span>
                <span>Index: {lib.indexingStatus}</span>
                <span>Verification: {lib.verificationStatus}</span>
              </div>

              {/* Download Progress Bar */}
              {mode === 'download' && (prog || stored) && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <span>
                      {isDownloading
                        ? prog?.status === 'verifying'
                          ? 'Verifying SHA-256 checksum…'
                          : 'Downloading chunks…'
                        : isPaused
                        ? 'Paused'
                        : isError
                        ? prog?.error || 'Error'
                        : stored
                        ? 'Stored offline in IndexedDB'
                        : ''}
                    </span>
                    <span className="font-semibold">
                      {prog
                        ? `${prog.percent}% (${formatBytes(prog.downloadedBytes)} / ${formatBytes(prog.totalBytes)})`
                        : stored
                        ? `100% (${formatBytes(stored.totalBytes)})`
                        : ''}
                    </span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${prog ? prog.percent : stored ? 100 : 0}%`,
                        background: isError
                          ? 'var(--accent-rose)'
                          : stored && !isDownloading
                          ? 'var(--accent-emerald)'
                          : 'linear-gradient(90deg, #c9a031, #ecd078)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Actions */}
              {mode === 'download' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!stored && !isDownloading && !isPaused && (
                    <button
                      id={`download-lib-${lib.engineId}`}
                      onClick={() => handleStartOrResume(lib.engineId)}
                      className="btn-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isError ? 'Retry Download' : 'Download Package'}</span>
                    </button>
                  )}
                  {isDownloading && (
                    <button
                      onClick={() => handlePause(lib.engineId)}
                      className="btn-outline-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  )}
                  {isPaused && (
                    <button
                      onClick={() => handleStartOrResume(lib.engineId)}
                      className="btn-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                  )}
                  {isError && (
                    <button
                      onClick={() => handleStartOrResume(lib.engineId)}
                      className="btn-outline-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                  )}
                  {stored && (
                    <>
                      <button
                        onClick={() => setActiveSearchEngine(activeSearchEngine === lib.engineId ? null : lib.engineId)}
                        className="btn-outline-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>{activeSearchEngine === lib.engineId ? 'Close Offline Reader' : 'Read Offline'}</span>
                      </button>
                      <button
                        onClick={() => handleDelete(lib.engineId)}
                        className="px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                        style={{ background: 'rgba(210,92,114,0.12)', color: 'var(--accent-rose)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Source list preview */}
              <div className="pt-2 border-t space-y-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Verified Sources ({lib.sources.length})
                </div>
                {lib.sources.slice(0, 3).map((src) => (
                  <div key={src.id} className="flex items-start justify-between gap-2 text-[11px]">
                    <span className="truncate" style={{ color: 'var(--text-muted)' }}>
                      {src.title} — {src.author} ({src.year})
                    </span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-0.5 hover:underline"
                      style={{ color: 'var(--accent-gold-bright)' }}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Offline Reader Drawer */}
      {inspectedRecord && (
        <section className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] flex items-center gap-1.5" style={{ color: 'var(--accent-emerald)' }}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Serving Directly From Local IndexedDB Offline Storage
              </div>
              <h3 className="font-display text-xl font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {inspectedRecord.pack?.engineName} (v{inspectedRecord.version})
              </h3>
              <div className="text-[10px] font-mono break-all" style={{ color: 'var(--text-muted)' }}>
                SHA-256: {inspectedRecord.sha256}
              </div>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search offline entries…"
                className="input-field w-full pl-9 pr-3 py-2 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {searchHits.map((entry: any) => (
              <div
                key={entry.id}
                className="rounded-xl p-4 space-y-1.5 text-xs"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
                    {language === 'hi' ? entry.titleHi : entry.title}
                  </span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded" style={{ background: 'var(--accent-gold-soft)', color: 'var(--text-muted)' }}>
                    {entry.category}
                  </span>
                </div>
                <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'hi' ? entry.contentHi : entry.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
