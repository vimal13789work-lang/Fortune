import React from 'react';
import type { Language, TarotCard } from '../types';

interface TarotCardVisualProps {
  card?: TarotCard;
  positionLabel?: string;
  reversed?: boolean;
  revealed: boolean;
  onClick?: () => void;
  language: Language;
  compact?: boolean;
}

export const TarotCardVisual: React.FC<TarotCardVisualProps> = ({
  card,
  positionLabel,
  reversed = false,
  revealed,
  onClick,
  language,
  compact = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group text-left rounded-xl transition-transform cursor-pointer ${
        compact ? 'w-20 h-32' : 'w-full min-h-[210px]'
      }`}
      style={{
        background: revealed
          ? 'linear-gradient(160deg, #1b1538 0%, #0d1229 100%)'
          : 'linear-gradient(160deg, #271a4a 0%, #0b1024 100%)',
        border: revealed ? '1px solid rgba(232, 200, 106, 0.55)' : '1px solid rgba(212, 175, 55, 0.25)',
        boxShadow: '0 10px 26px rgba(3,5,16,0.45)',
      }}
    >
      {!revealed || !card ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-2">
          <div
            className="w-full h-full rounded-lg border border-dashed flex items-center justify-center"
            style={{ borderColor: 'rgba(212, 175, 55, 0.35)' }}
          >
            <span className="text-xl" style={{ color: '#e8c86a' }}>
              ✦
            </span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full p-3 flex flex-col justify-between gap-2 text-[#f5f1e8]">
          {positionLabel && (
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#ecd078] font-semibold">
              {positionLabel}
            </div>
          )}
          <div className="flex flex-col items-center justify-center py-2">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2"
              style={{
                background: 'rgba(212, 175, 55, 0.14)',
                border: '1px solid rgba(232, 200, 106, 0.45)',
                transform: reversed ? 'rotate(180deg)' : 'none',
                transition: 'transform 260ms ease',
              }}
            >
              {card.symbol}
            </div>
            <div className="font-display text-sm font-semibold text-center leading-tight">
              {language === 'hi' ? card.nameHi : card.name}
            </div>
            <div className="text-[10px] mt-1 text-[#c3bdd4]">
              {card.element} · {reversed ? (language === 'hi' ? 'उल्टा' : 'Reversed') : language === 'hi' ? 'सीधा' : 'Upright'}
            </div>
          </div>
          <div className="text-[10px] text-center text-[#c3bdd4] line-clamp-2">
            {(reversed ? card.reversedKeywords : card.uprightKeywords).join(' · ')}
          </div>
        </div>
      )}
    </button>
  );
};
