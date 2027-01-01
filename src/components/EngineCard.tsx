import React from 'react';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  Hand,
  Moon,
  ScanFace,
  Sparkles,
  Database,
} from 'lucide-react';
import type { EngineManifest, Language } from '../types';
import { t } from '../i18n';

interface EngineCardProps {
  engine: EngineManifest;
  language: Language;
  isOfflineDownloaded?: boolean;
  onStart: (engineId: string) => void;
}

export function getEngineIcon(engineId: string) {
  switch (engineId) {
    case 'palmistry':
      return <Hand className="w-5 h-5" />;
    case 'face-reading':
      return <ScanFace className="w-5 h-5" />;
    case 'tarot':
      return <Sparkles className="w-5 h-5" />;
    case 'body-language':
      return <Activity className="w-5 h-5" />;
    case 'dream-science':
      return <Moon className="w-5 h-5" />;
    case 'numerology':
      return <Calculator className="w-5 h-5" />;
    default:
      return <Compass className="w-5 h-5" />;
  }
}

export const EngineCard: React.FC<EngineCardProps> = ({
  engine,
  language,
  isOfflineDownloaded,
  onStart,
}) => {
  const s = t(language);
  const isPlanned = engine.status === 'future_slot';
  const title = language === 'hi' ? engine.nameHi : engine.name;
  const subtitle = language === 'hi' ? engine.name : engine.nameHi;
  const desc = language === 'hi' ? engine.shortDescriptionHi : engine.shortDescription;
  const feats = language === 'hi' ? engine.featuresHi : engine.features;

  return (
    <article
      className={`rounded-2xl p-6 flex flex-col justify-between gap-5 ${
        isPlanned ? 'surface-card opacity-80' : 'surface-card-interactive'
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'var(--accent-gold-soft)',
                color: 'var(--accent-gold-bright)',
                border: '1px solid var(--border-strong)',
              }}
            >
              {getEngineIcon(engine.id)}
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--accent-gold)' }}>
                Engine {engine.number} · v{engine.version}
              </div>
              <h3 className="font-display font-semibold text-lg leading-snug" style={{ color: 'var(--text-primary)' }}>
                {title}
              </h3>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {desc}
        </p>

        <ul className="space-y-1.5">
          {feats.slice(0, 4).map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" style={{ color: isOfflineDownloaded ? 'var(--accent-emerald)' : 'var(--accent-gold)' }} />
            {isPlanned
              ? s.futureSlot
              : isOfflineDownloaded
              ? s.offlineReady
              : `${engine.libraryStats.sourceCount} verified sources`}
          </span>
          {!isPlanned && <span>{engine.libraryStats.indexedDocuments} docs</span>}
        </div>

        {isPlanned ? (
          <div
            className="w-full py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-2"
            style={{ background: 'var(--accent-gold-soft)', color: 'var(--text-secondary)' }}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'भविष्य विस्तार हेतु आरक्षित' : 'Out of scope in v1.0 · Registry Slot Ready'}</span>
          </div>
        ) : (
          <button
            id={`start-engine-${engine.id}`}
            onClick={() => onStart(engine.id)}
            className="btn-gold w-full py-2.5 px-4 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{s.startReading}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </article>
  );
};
