import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Download,
  ExternalLink,
  Printer,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import type { Language, StructuredReport } from '../types';
import { t } from '../i18n';
import { api } from '../lib/api';

interface ReportViewerProps {
  report: StructuredReport;
  language: Language;
  isAuthenticated: boolean;
  initiallySaved?: boolean;
  onRequireAuth?: () => void;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({
  report,
  language,
  isAuthenticated,
  initiallySaved = false,
  onRequireAuth,
}) => {
  const s = t(language);
  const [saved, setSaved] = useState(initiallySaved);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    setMsg(null);
    try {
      await api.downloadReportPdf(report);
    } catch (err: any) {
      setMsg(err?.message || 'PDF export failed');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (!report.id) return;
    try {
      const next = !saved;
      await api.toggleSaveReading(report.id, next);
      setSaved(next);
    } catch (err: any) {
      setMsg(err?.message || 'Could not update bookmark.');
    }
  };

  const renderBody = (content: string | string[]) => {
    if (Array.isArray(content)) {
      return (
        <ul className="space-y-2">
          {content.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent-gold)' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {content}
      </p>
    );
  };

  const sec = report.sections;
  const blocks: Array<{ label: string; content: string | string[] }> = [
    { label: s.reportSections[0], content: sec.userInputSummary },
    { label: s.reportSections[1], content: sec.imageOrDataAnalysis },
    { label: s.reportSections[2], content: sec.traditionalInterpretation },
    { label: s.reportSections[3], content: sec.positiveIndicators },
    { label: s.reportSections[4], content: sec.areasRequiringAttention },
    { label: s.reportSections[5], content: sec.careerAndPersonalLifeThemes },
    { label: s.reportSections[6], content: sec.relationshipThemes },
    { label: s.reportSections[7], content: sec.futureOrientedTraditionalReading },
    { label: s.reportSections[8], content: sec.limitationsAndUncertainty },
  ];

  return (
    <section className="surface-card rounded-2xl overflow-hidden">
      {/* Header Banner */}
      <div
        className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ borderColor: 'var(--border-subtle)', background: 'linear-gradient(120deg, rgba(52,33,89,0.35), rgba(14,19,43,0.4))' }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium" style={{ color: 'var(--accent-gold-bright)' }}>
            <span>{report.engineName}</span>
            <span>·</span>
            <span>v{report.engineVersion}</span>
            <span>·</span>
            <span className="uppercase">{report.depth}</span>
          </div>
          <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {report.title}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs pt-1" style={{ color: 'var(--text-muted)' }}>
            <span className="flex items-center gap-1">
              {report.aiMode === 'gemini_live' ? (
                <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-emerald)' }} />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
              )}
              {report.aiModeLabel}
            </span>
            <span>·</span>
            <span>{report.retrievalSummary.hitsCount} RAG docs</span>
            {report.retrievalSummary.conflictsDetected > 0 && (
              <>
                <span>·</span>
                <span style={{ color: 'var(--accent-amber)' }}>
                  {report.retrievalSummary.conflictsDetected} conflicting view(s) flagged
                </span>
              </>
            )}
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          {report.id && (
            <button
              onClick={handleToggleSave}
              className="btn-outline-gold px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              {saved ? <BookmarkCheck className="w-4 h-4" style={{ color: 'var(--accent-gold-bright)' }} /> : <Bookmark className="w-4 h-4" />}
              <span>{saved ? s.saved : s.saveReport}</span>
            </button>
          )}
          <button
            id="download-pdf-btn"
            onClick={handleDownloadPdf}
            disabled={pdfBusy}
            className="btn-gold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{pdfBusy ? 'PDF…' : s.downloadPdf}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="btn-outline-gold px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            title="Uses browser font shaping for crisp Devanagari print-to-PDF"
          >
            <Printer className="w-4 h-4" />
            <span>{s.printPdf}</span>
          </button>
        </div>
      </div>

      {report.aiMode !== 'gemini_live' && (
        <div
          className="mx-6 mt-5 rounded-xl px-4 py-3 text-xs leading-relaxed"
          style={{ background: 'rgba(217, 155, 38, 0.1)', border: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}
        >
          <strong style={{ color: 'var(--accent-gold-bright)' }}>
            {language === 'hi' ? 'लाइव AI स्थिति: ' : 'Live AI Mode Notice: '}
          </strong>
          {report.aiNotice ||
            'GEMINI_API_KEY is not configured on the backend. This report presents verified knowledge-base entries and deterministic calculations only — no fake AI prose.'}
        </div>
      )}

      {msg && <div className="mx-6 mt-3 text-xs" style={{ color: 'var(--accent-rose)' }}>{msg}</div>}

      <div className="p-6 space-y-6">
        {blocks.map((block) => (
          <div key={block.label} className="space-y-2.5 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="font-display text-base font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
              {block.label}
            </h3>
            {renderBody(block.content)}
          </div>
        ))}

        {/* Section 10: Reference Sources */}
        <div className="space-y-3">
          <h3 className="font-display text-base font-semibold" style={{ color: 'var(--accent-gold-bright)' }}>
            {s.reportSections[9]}
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            {sec.referenceSources.map((src) => (
              <div
                key={src.id}
                className="rounded-xl p-3.5 text-xs space-y-1"
                style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {src.title}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  {src.author} · {src.year}
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  {src.publication} ({src.tradition})
                </div>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 pt-1 hover:underline"
                    style={{ color: 'var(--accent-gold-bright)' }}
                  >
                    <span>{src.verificationStatus === 'verified_url' ? 'Open Verified Source' : 'Reference Record'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
