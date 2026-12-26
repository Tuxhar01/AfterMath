import { LEVEL_DEFS, LEVEL_ORDER } from '@/domain/levels';
import type { LearningLevel } from '@/domain/types';

interface LevelSymbolProps {
  level: LearningLevel;
  size?: number;
  tone?: 'dark' | 'light';
}

/**
 * Cohesive geometric SVG marks for Aftermath's 4-level progression.
 * Designed strictly from the pine/ivory/lime brand system — no medals, stars, or trophies.
 */
export function LevelSymbol({ level, size = 22, tone = 'light' }: LevelSymbolProps) {
  const stroke = tone === 'dark' ? '#C4F56A' : '#092B25';
  const secondary = tone === 'dark' ? '#BDD0C9' : '#425953';

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      {level === 'observer' && (
        <>
          <line x1="3" y1="12" x2="21" y2="12" stroke={secondary} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="3.5" fill={stroke} />
        </>
      )}
      {level === 'explorer' && (
        <>
          <path d="M3 12H10C13 12 14.5 7 21 7" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M10 12C13 12 14.5 17 21 17" stroke={secondary} strokeWidth="1.8" strokeDasharray="2.5 2" strokeLinecap="round" />
          <circle cx="10" cy="12" r="2.2" fill={stroke} />
        </>
      )}
      {level === 'strategist' && (
        <>
          <path d="M4 17L12 7L20 17Z" stroke={secondary} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="12" cy="7" r="2.4" fill={stroke} />
          <circle cx="4" cy="17" r="2" fill={secondary} />
          <circle cx="20" cy="17" r="2" fill={secondary} />
        </>
      )}
      {level === 'architect' && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" stroke={secondary} strokeWidth="1.6" />
          <line x1="4" y1="12" x2="20" y2="12" stroke={stroke} strokeWidth="1.8" />
          <line x1="12" y1="4" x2="12" y2="20" stroke={secondary} strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2.4" fill={stroke} />
        </>
      )}
    </svg>
  );
}

interface LevelSelectorStripProps {
  selected: LearningLevel;
  recommended?: LearningLevel | null;
  onSelect: (level: LearningLevel) => void;
}

export function LevelSelectorStrip({ selected, recommended, onSelect }: LevelSelectorStripProps) {
  return (
    <div className="lvl-strip" role="radiogroup" aria-label="Choose starting learning level">
      {LEVEL_ORDER.map((lvl) => {
        const def = LEVEL_DEFS[lvl];
        const isActive = selected === lvl;
        const isRec = recommended === lvl;
        return (
          <button
            key={lvl}
            type="button"
            role="radio"
            aria-checked={isActive}
            className={`lvl-card ${isActive ? 'lvl-card--active' : ''}`}
            onClick={() => onSelect(lvl)}
          >
            <div className="lvl-card-top">
              <LevelSymbol level={lvl} size={22} tone={isActive ? 'dark' : 'light'} />
              <span className="lvl-card-code">
                {def.code}{isRec ? ' · Suggested' : ''}
              </span>
            </div>
            <span className="lvl-card-title">{def.label}</span>
            <span className="lvl-card-desc">{def.summary}</span>
          </button>
        );
      })}
    </div>
  );
}
