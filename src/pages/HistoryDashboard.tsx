import React, { useEffect, useState } from 'react';
import { Bookmark, Moon, Search, Trash2, Eye } from 'lucide-react';
import type { DreamEntry, Language, PublicUser, ReadingHistoryRow, StructuredReport } from '../types';
import { api } from '../lib/api';
import { ReportViewer } from '../components/ReportViewer';

interface HistoryDashboardProps {
  language: Language;
  user: PublicUser | null;
  onRequireAuth: () => void;
}

export const HistoryDashboard: React.FC<HistoryDashboardProps> = ({ language, user, onRequireAuth }) => {
  const [tab, setTab] = useState<'readings' | 'saved' | 'dreams'>('readings');
  const [readings, setReadings] = useState<ReadingHistoryRow[]>([]);
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [dreamQuery, setDreamQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<StructuredReport | null>(null);
  const [selectedSaved, setSelectedSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (tab === 'dreams') {
        const res = await api.dreams(dreamQuery);
        setDreams(res.dreams);
      } else {
        const res = await api.readings({ saved: tab === 'saved' });
        setReadings(res.readings);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user, tab]);

  if (!user) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {language === 'hi' ? 'पठन इतिहास एवं स्वप्न डायरी' : 'Reading History & Dream Journal'}
        </h1>
        <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
          {language === 'hi'
            ? 'अपनी सहेजी गई रिपोर्ट और खोजने योग्य स्वप्न इतिहास देखने के लिए कृपया साइन इन करें।'
            : 'Sign in to store and search your reading reports, bookmarks, and personal dream history inside SQLite.'}
        </p>
        <button onClick={onRequireAuth} className="btn-gold px-5 py-2.5 rounded-xl text-sm cursor-pointer">
          {language === 'hi' ? 'साइन इन / पंजीकरण करें' : 'Sign In / Register'}
        </button>
      </div>
    );
  }

  const openReading = async (id: string) => {
    const res = await api.readingById(id);
    setSelectedReport(res.report);
    setSelectedSaved(res.saved);
  };

  const removeReading = async (id: string) => {
    await api.deleteReading(id);
    if (selectedReport?.id === id) setSelectedReport(null);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {language === 'hi' ? 'व्यक्तिगत संग्रह' : 'Personal Archive'}
          </div>
          <h1 className="font-display text-3xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
            {language === 'hi' ? 'पठन इतिहास एवं रिपोर्ट' : 'History & Saved Reports'}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
          {[
            { id: 'readings', label: language === 'hi' ? 'सभी पठन' : 'All Readings' },
            { id: 'saved', label: language === 'hi' ? 'सहेजी गईं' : 'Saved', icon: <Bookmark className="w-3.5 h-3.5" /> },
            { id: 'dreams', label: language === 'hi' ? 'स्वप्न डायरी' : 'Dream Journal', icon: <Moon className="w-3.5 h-3.5" /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id as any);
                setSelectedReport(null);
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{
                background: tab === item.id ? 'var(--accent-gold-soft)' : 'transparent',
                color: tab === item.id ? 'var(--accent-gold-bright)' : 'var(--text-secondary)',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'dreams' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
              <input
                value={dreamQuery}
                onChange={(e) => setDreamQuery(e.target.value)}
                placeholder={language === 'hi' ? 'स्वप्न या प्रतीक खोजें (जैसे पानी, साँप)…' : 'Search dreams or symbols (e.g. water, snake)…'}
                className="input-field w-full pl-9 pr-3 py-2 rounded-xl text-sm"
              />
            </div>
            <button onClick={loadData} className="btn-gold px-4 py-2 rounded-xl text-xs cursor-pointer">
              {language === 'hi' ? 'खोजें' : 'Search'}
            </button>
          </div>

          {dreams.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              {language === 'hi' ? 'अभी कोई स्वप्न प्रविष्टि नहीं मिली।' : 'No dream journal entries found yet.'}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {dreams.map((d) => (
                <div key={d.id} className="surface-card rounded-2xl p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {d.title}
                    </h3>
                    <span className="text-[10px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {new Date(d.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed line-clamp-4" style={{ color: 'var(--text-secondary)' }}>
                    {d.narrative}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {d.symbols.map((s) => (
                      <span
                        key={s.key}
                        className="px-2 py-0.5 rounded-full text-[10px]"
                        style={{ background: 'var(--accent-gold-soft)', color: 'var(--accent-gold-bright)' }}
                      >
                        {language === 'hi' ? s.labelHi : s.label}
                      </span>
                    ))}
                  </div>
                  {d.reading_id && (
                    <button
                      onClick={() => openReading(d.reading_id!)}
                      className="btn-outline-gold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'hi' ? 'रिपोर्ट खोलें' : 'View Report'}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab !== 'dreams' && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</div>
          ) : readings.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              {language === 'hi' ? 'अभी कोई सहेजा हुआ पठन उपलब्ध नहीं है।' : 'No readings recorded yet. Run any engine to build your history.'}
            </div>
          ) : (
            readings.map((row) => (
              <div
                key={row.id}
                className="surface-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
                    {row.engine_id} · v{row.engine_version} · {row.depth} · {new Date(row.created_at).toLocaleString()}
                  </div>
                  <div className="font-display font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
                    {row.title}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openReading(row.id)}
                    className="btn-gold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'खोलें' : 'Open'}</span>
                  </button>
                  <button
                    onClick={() => removeReading(row.id)}
                    className="p-1.5 rounded-lg cursor-pointer"
                    style={{ background: 'rgba(210,92,114,0.12)', color: 'var(--accent-rose)' }}
                    aria-label="Delete reading"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedReport && (
        <div className="pt-4">
          <ReportViewer
            report={selectedReport}
            language={language}
            isAuthenticated={Boolean(user)}
            initiallySaved={selectedSaved}
            onRequireAuth={onRequireAuth}
          />
        </div>
      )}
    </div>
  );
};
