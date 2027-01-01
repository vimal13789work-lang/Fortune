import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { Language } from '../types';

interface DisclaimerBannerProps {
  text: string;
  language: Language;
  variant?: 'info' | 'warning';
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ text, language, variant = 'info' }) => {
  return (
    <div
      role="note"
      className="rounded-xl px-4 py-3 flex items-start gap-3 text-xs leading-relaxed"
      style={{
        background: variant === 'warning' ? 'rgba(217, 155, 38, 0.1)' : 'var(--accent-gold-soft)',
        border: '1px solid var(--border-strong)',
        color: 'var(--text-secondary)',
      }}
    >
      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold-bright)' }} />
      <div>
        <strong className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {language === 'hi' ? 'पारदर्शिता एवं सीमा सूचना: ' : 'Scope & Evidence Notice: '}
        </strong>
        {text}
      </div>
    </div>
  );
};
