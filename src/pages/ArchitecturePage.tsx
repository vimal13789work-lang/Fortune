import React, { useEffect, useState } from 'react';
import { Cpu, GitBranch, Layers, ShieldCheck } from 'lucide-react';
import type { EngineManifest, Language } from '../types';
import { api } from '../lib/api';

interface ArchitecturePageProps {
  engines: EngineManifest[];
  language: Language;
}

export const ArchitecturePage: React.FC<ArchitecturePageProps> = ({ engines, language }) => {
  const [selectedId, setSelectedId] = useState<string>(engines[0]?.id || 'palmistry');
  const [detail, setDetail] = useState<{ methodology: string | null; systemInstructionsPreview: string | null } | null>(null);

  useEffect(() => {
    if (!selectedId) return;
    api
      .engineDetail(selectedId)
      .then((res) =>
        setDetail({
          methodology: res.methodology,
          systemInstructionsPreview: res.systemInstructionsPreview,
        })
      )
      .catch(() => setDetail(null));
  }, [selectedId]);

  const active = engines.find((e) => e.id === selectedId) || engines[0];

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold" style={{ color: 'var(--accent-gold)' }}>
          {language === 'hi' ? 'भविष्य विस्तार योग्य संरचना' : 'Scalable Plugin Registry'}
        </div>
        <h1 className="font-display text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {language === 'hi' ? 'स्वतंत्र AI इंजन रजिस्ट्री एवं वास्तुकला' : 'Independent Engine Registry & Architecture'}
        </h1>
        <p className="text-sm max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
          {language === 'hi'
            ? 'हर विद्या अपने अलग निर्देशों, ज्ञान-आधार, RAG रिट्रीवर, व्याख्या पद्धति और संस्करण इतिहास के साथ पंजीकृत है। कुंडली/वैदिक ज्योतिष भविष्य में बिना कोर बदले जोड़ा जा सकता है।'
            : 'Every discipline is registered with its own Engine ID, instructions, isolated knowledge pack, RAG retriever, workflow, report template, and version log. Kundli / Vedic Astrology is reserved as a pluggable future slot.'}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-2.5">
          {engines.map((eng) => {
            const isSelected = eng.id === selectedId;
            return (
              <button
                key={eng.id}
                onClick={() => setSelectedId(eng.id)}
                className="w-full text-left rounded-xl p-3.5 cursor-pointer flex items-center justify-between gap-2"
                style={{
                  background: isSelected ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                  border: isSelected ? '1px solid var(--border-strong)' : '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-gold)' }}>
                    {eng.number} · {eng.id} · v{eng.version}
                  </div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {language === 'hi' ? eng.nameHi : eng.name}
                  </div>
                </div>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full"
                  style={{
                    background: eng.status === 'active' ? 'rgba(46,168,127,0.16)' : 'rgba(217,155,38,0.16)',
                    color: eng.status === 'active' ? 'var(--accent-emerald)' : 'var(--accent-amber)',
                  }}
                >
                  {eng.status === 'active' ? 'Active' : 'Future'}
                </span>
              </button>
            );
          })}
        </div>

        {active && (
          <div className="lg:col-span-2 surface-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-mono" style={{ color: 'var(--accent-gold-bright)' }}>
                  id: "{active.id}" · template: "{active.reportTemplateId}"
                </div>
                <h2 className="font-display text-2xl font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {language === 'hi' ? active.nameHi : active.name}
                </h2>
              </div>
              <div className="text-xs space-y-1 text-right" style={{ color: 'var(--text-muted)' }}>
                <div className="flex items-center gap-1 justify-end">
                  <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                  {active.aiModelConfig.provider} / {active.aiModelConfig.defaultModel}
                </div>
                <div>Input: {active.inputType} · Multimodal: {active.aiModelConfig.multimodal ? 'Yes' : 'No'}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
                <Layers className="w-4 h-4" />
                <span>Processing Workflow</span>
              </div>
              <ol className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                {active.processingWorkflow.map((w, i) => (
                  <li key={w} className="flex gap-2">
                    <span className="font-mono font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      0{i + 1}.
                    </span>
                    <span>{w}</span>
                  </li>
                ))}
              </ol>
            </div>

            {detail?.methodology && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
                  Interpretation Methodology
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {detail.methodology}
                </p>
              </div>
            )}

            {detail?.systemInstructionsPreview && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Isolated System Instructions</span>
                </div>
                <pre
                  className="text-[11px] leading-relaxed whitespace-pre-wrap p-3.5 rounded-xl overflow-x-auto"
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {detail.systemInstructionsPreview}
                </pre>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-gold-bright)' }}>
                <GitBranch className="w-4 h-4" />
                <span>Version & Update History</span>
              </div>
              <div className="space-y-2">
                {active.updateHistory.map((h) => (
                  <div
                    key={`${h.version}-${h.date}`}
                    className="rounded-lg p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                  >
                    <span className="font-mono font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
                      v{h.version}
                    </span>
                    <span className="flex-1" style={{ color: 'var(--text-secondary)' }}>
                      {h.notes}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>{h.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
