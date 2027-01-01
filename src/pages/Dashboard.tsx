import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Cpu, ShieldCheck, AlertCircle } from 'lucide-react';
import type { EngineManifest, HealthStatus, Language } from '../types';
import { t } from '../i18n';
import { EngineCard } from '../components/EngineCard';

interface DashboardProps {
  engines: EngineManifest[];
  offlineIds: Set<string>;
  health: HealthStatus | null;
  language: Language;
  personalKeyStatus?: 'linked' | 'not_available' | 'not_working';
  onStartEngine: (engineId: string) => void;
  onOpenLibrary: () => void;
  onOpenArchitecture: () => void;
  onOpenSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  engines,
  offlineIds,
  health,
  language,
  personalKeyStatus,
  onStartEngine,
  onOpenLibrary,
  onOpenArchitecture,
  onOpenSettings,
}) => {
  const s = t(language);
  const activeCount = engines.filter((e) => e.status === 'active').length;
  const totalSources = engines.reduce((sum, e) => sum + e.libraryStats.sourceCount, 0);
  const totalDocs = engines.reduce((sum, e) => sum + e.libraryStats.indexedDocuments, 0);

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden border" style={{ borderColor: 'var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}>
        <img
          src="/hero-celestial.jpg"
          alt="Celestial brass astrolabe artwork"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-12 sm:py-16 lg:py-20 max-w-3xl space-y-6">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-gold-bright)' }}>
            {s.heroEyebrow}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
            {s.heroTitle}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            {s.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#engines-grid"
              className="btn-gold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-2"
            >
              <span>{s.exploreEngines}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              onClick={onOpenLibrary}
              className="btn-outline-gold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{s.openLibrary}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold-bright)' }} />
              {activeCount} {language === 'hi' ? 'स्वतंत्र इंजन' : 'Isolated Engines'}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold-bright)' }} />
              {totalSources} {language === 'hi' ? 'सत्यापित स्रोत' : 'Verified Sources'} · {totalDocs} {language === 'hi' ? 'दस्तावेज़' : 'Indexed Docs'}
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 hover:underline cursor-pointer"
            >
              {personalKeyStatus === 'linked' || health?.aiProvider.configured ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-emerald)' }} />
                  <span style={{ color: 'var(--accent-emerald)' }}>
                    {language === 'hi' ? 'आपकी API की लिंक है' : 'Your API key is already linked'}
                  </span>
                </>
              ) : personalKeyStatus === 'not_working' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-rose)' }} />
                  <span style={{ color: 'var(--accent-rose)' }}>
                    {language === 'hi' ? 'API की काम नहीं कर रही है (सेटिंग्स देखें)' : 'API Key not working (Check Settings)'}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-rose)' }} />
                  <span style={{ color: 'var(--accent-rose)' }}>
                    {language === 'hi' ? 'API की उपलब्ध नहीं है (सेटिंग्स में जोड़ें)' : 'API Key not available (Add in Settings)'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Engine Cards Grid */}
      <section id="engines-grid" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent-gold)' }}>
              {language === 'hi' ? 'विद्या चयन' : 'Engine Registry'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
              {language === 'hi' ? 'अपनी पारंपरिक विद्या चुनें' : 'Select a Knowledge Discipline'}
            </h2>
          </div>
          <button
            onClick={onOpenArchitecture}
            className="text-xs font-medium inline-flex items-center gap-1.5 hover:underline cursor-pointer"
            style={{ color: 'var(--accent-gold-bright)' }}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'इंजन आइसोलेशन आर्किटेक्चर देखें' : 'Inspect Engine Isolation Architecture'}</span>
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {engines.map((engine) => (
            <EngineCard
              key={engine.id}
              engine={engine}
              language={language}
              isOfflineDownloaded={offlineIds.has(engine.id)}
              onStart={onStartEngine}
            />
          ))}
        </div>
      </section>

      {/* Architecture Highlight Strip */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {language === 'hi' ? 'शून्य क्रॉस-मिश्रण सिद्धांत' : 'Zero Cross-Discipline Contamination'}
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {language === 'hi'
                ? 'प्रत्येक इंजन के अपने निर्देश, शोध पुस्तकालय, RAG रिट्रीवर, रिपोर्ट प्रणाली और संस्करण इतिहास हैं।'
                : 'Every discipline runs an isolated pipeline so Palmistry, Samudrik Shastra, Tarot, Body Language, Dreams, and Numerology never bleed into one another.'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          {(language === 'hi'
            ? ['स्वतंत्र सिस्टम निर्देश', 'सत्यापित शोध स्रोत', 'अलग RAG रिट्रीवर', 'विरोधाभास चिह्नांकन', '10-खंडीय PDF रिपोर्ट']
            : ['Dedicated Instructions', 'Verified Bibliography', 'Scoped RAG Retriever', 'Conflict Detection', '10-Section PDF Report']
          ).map((step, i) => (
            <div
              key={step}
              className="rounded-xl p-3.5 text-center space-y-1"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="font-display text-sm font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
                0{i + 1}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>{step}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
