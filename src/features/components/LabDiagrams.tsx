import type { LabId } from '@/domain/types';

export function LabDiagram({ labId }: { labId: LabId }) {
  switch (labId) {
    case 'salary':
      return (
        <svg viewBox="0 0 88 52" width="88" height="52" aria-hidden="true">
          <rect x="4" y="34" width="80" height="12" fill="#f2e7dc" />
          <line x1="4" y1="34" x2="84" y2="34" stroke="#697974" strokeWidth="1.2" />
          <path d="M6 22 L28 16 L50 12 L78 24" fill="none" stroke="#006c5f" strokeWidth="2.5" />
          <path d="M6 22 L28 38 L50 30 L78 42" fill="none" stroke="#a44224" strokeWidth="2.2" strokeDasharray="4 3" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 88 52" width="88" height="52" aria-hidden="true">
          <rect x="22" y="10" width="44" height="36" rx="2" fill="#fbfaf5" stroke="#172c29" strokeWidth="1.8" />
          <rect x="23" y="24" width="42" height="21" fill="#e6ede2" />
          <line x1="16" y1="18" x2="72" y2="18" stroke="#a44224" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M66 18 Q76 18 76 32" fill="none" stroke="#a44224" strokeWidth="2" />
        </svg>
      );
    case 'news':
      return (
        <svg viewBox="0 0 88 52" width="88" height="52" aria-hidden="true">
          <rect x="12" y="8" width="64" height="36" fill="#fbfaf5" stroke="#172c29" strokeWidth="1.5" />
          <line x1="44" y1="8" x2="44" y2="44" stroke="#b9c6bd" strokeWidth="1.5" />
          <line x1="12" y1="26" x2="76" y2="26" stroke="#b9c6bd" strokeWidth="1.5" />
          <rect x="13" y="9" width="30" height="16" fill="#a44224" opacity="0.25" />
          <rect x="45" y="9" width="30" height="16" fill="#006c5f" opacity="0.25" />
        </svg>
      );
    case 'business':
      return (
        <svg viewBox="0 0 88 52" width="88" height="52" aria-hidden="true">
          <line x1="10" y1="42" x2="80" y2="42" stroke="#697974" strokeWidth="1.2" />
          <line x1="10" y1="36" x2="80" y2="16" stroke="#a44224" strokeWidth="2.2" strokeDasharray="4 3" />
          <line x1="10" y1="42" x2="80" y2="10" stroke="#006c5f" strokeWidth="2.5" />
          <circle cx="48" cy="25" r="3" fill="#172c29" />
        </svg>
      );
    case 'energy':
      return (
        <svg viewBox="0 0 88 52" width="88" height="52" aria-hidden="true">
          <line x1="8" y1="18" x2="80" y2="18" stroke="#a44224" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="14" y="30" width="12" height="14" fill="#006c5f" />
          <rect x="30" y="10" width="12" height="34" fill="#a44224" />
          <rect x="46" y="20" width="12" height="24" fill="#006c5f" />
          <rect x="62" y="36" width="12" height="8" fill="#006c5f" />
        </svg>
      );
  }
}
