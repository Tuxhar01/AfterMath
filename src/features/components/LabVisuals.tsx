import { Suspense, lazy, useEffect, useState } from 'react';
import { formatINR, formatTenths } from '@/domain/format';
import {
  BUSINESS_LEVEL_CONFIG,
  ENERGY_LEVEL_CONFIG,
  NEWS_LEVEL_CONFIG,
  WATER_LEVEL_CONFIG,
} from '@/domain/levelConfigs';
import type { BusinessRow, EnergyRow, NewsRow, WaterRow } from '@/domain/labs';
import type { LearningLevel } from '@/domain/types';

const WaterTank3D = lazy(() =>
  import('./three/LabScenes3D').then((m) => ({ default: m.WaterTank3D }))
);
const PowerGrid3D = lazy(() =>
  import('./three/LabScenes3D').then((m) => ({ default: m.PowerGrid3D }))
);
const PrintShop3D = lazy(() =>
  import('./three/LabScenes3D').then((m) => ({ default: m.PrintShop3D }))
);

function useCanShow3D(): { can3D: boolean; reducedMotion: boolean } {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglOk, setWebglOk] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const docReduced = document.documentElement.dataset.reducedMotion === 'true';
    setReducedMotion(Boolean(mq?.matches || docReduced));

    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      setWebglOk(Boolean(gl));
    } catch {
      setWebglOk(false);
    }
  }, []);

  return { can3D: webglOk && !reducedMotion, reducedMotion };
}

export function WaterVisual({
  rows,
  level = 'explorer',
}: {
  rows: WaterRow[];
  level?: LearningLevel;
}) {
  const cfg = WATER_LEVEL_CONFIG[level];
  const { can3D, reducedMotion } = useCanShow3D();
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [fallback2D, setFallback2D] = useState(false);

  const show3D = can3D && mode === '3d' && !fallback2D;
  const latest = rows[rows.length - 1];
  const stored = latest ? latest.closeL : cfg.openingL;
  const pct = Math.max(0, Math.min(100, (stored / cfg.capacityL) * 100));
  const totalOverflow = rows.reduce((s, r) => s + r.overflowL, 0);
  const totalUnmet = rows.reduce((s, r) => s + r.unmetL, 0);

  return (
    <div className="artifact-box">
      <div className="row-between" style={{ marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <span className="eyebrow">Tank · Capacity {cfg.capacityL} L</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="num" style={{ fontWeight: 700 }}>{stored} L stored</span>
          {can3D && !fallback2D && (
            <button
              type="button"
              className="scene3d-toggle"
              aria-pressed={show3D}
              onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
            >
              {show3D ? '2D cross-section' : '3D reservoir'}
            </button>
          )}
        </div>
      </div>

      {show3D ? (
        <Suspense
          fallback={
            <div className="scene3d-shell" aria-busy="true">
              <span className="scene3d-caption">Loading 3D reservoir…</span>
            </div>
          }
        >
          <WaterTank3D
            rows={rows}
            level={level}
            reducedMotion={reducedMotion}
            onFallback={() => setFallback2D(true)}
          />
        </Suspense>
      ) : (
        <svg
          viewBox="0 0 360 130"
          style={{ width: '100%', maxWidth: '420px', display: 'block' }}
          role="img"
          aria-label={`Tank stores ${stored} litres out of ${cfg.capacityL} litres. Total overflow ${totalOverflow} litres.`}
        >
          <rect x="40" y="16" width="220" height="96" fill="#fbfaf5" stroke="#172c29" strokeWidth="2" />
          <rect
            x="42"
            y={110 - (pct / 100) * 92}
            width="216"
            height={(pct / 100) * 92}
            fill={totalUnmet > 0 ? '#f2d9cb' : '#d9e8dc'}
          />
          <line x1="28" y1="16" x2="276" y2="16" stroke="#a44224" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="282" y="20" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#a44224">
            {cfg.capacityL} L cap
          </text>
          <text x="150" y="70" textAnchor="middle" fontSize="16" fontFamily="Newsreader, Georgia, serif" fill="#172c29">
            {stored} L
          </text>
          {totalOverflow > 0 && (
            <text x="282" y="54" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#a44224">
              Spilled: {totalOverflow} L
            </text>
          )}
          {totalUnmet > 0 && (
            <text x="282" y="74" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#a44224">
              Unmet: {totalUnmet} L
            </text>
          )}
        </svg>
      )}
    </div>
  );
}

export function NewsVisual({
  rows,
  level = 'explorer',
}: {
  rows: NewsRow[];
  level?: LearningLevel;
}) {
  const cfg = NEWS_LEVEL_CONFIG[level];
  const latest = rows[rows.length - 1];
  const filter = latest?.filter ?? 'broad';
  const fFalse = latest?.flaggedFalse ?? cfg.broadFalse;
  const fTrue = latest?.flaggedTrue ?? cfg.broadTrue;
  const trueTotal = 1000 - cfg.falseCount;
  const missedFalse = cfg.falseCount - fFalse;
  const unflaggedTrue = trueTotal - fTrue;

  return (
    <div className="artifact-box">
      <div className="row-between" style={{ marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <span className="eyebrow">Evidence matrix · {filter === 'broad' ? 'Broad' : 'Narrow'} filter</span>
        {latest && (
          <span className="num" style={{ fontWeight: 700 }}>
            Precision {fFalse}/{fFalse + fTrue} ({Math.round((fFalse / Math.max(1, fFalse + fTrue)) * 100)}%)
          </span>
        )}
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Archive status</th>
              <th className="num-col">Flagged</th>
              <th className="num-col">Not flagged</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>False stories ({cfg.falseCount})</td>
              <td className="num-col tone-a"><strong>{fFalse}</strong></td>
              <td className="num-col tone-muted">{missedFalse}</td>
            </tr>
            <tr>
              <td>True stories ({trueTotal})</td>
              <td className="num-col tone-b"><strong>{fTrue}</strong></td>
              <td className="num-col tone-muted">{unflaggedTrue}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {latest && latest.step > 1 && (
        <p className="field-hint" style={{ marginTop: '10px' }}>
          Expected reviewed so far: <strong>{formatTenths(latest.cumulativeFalseFoundTenths)} false</strong> found and{' '}
          <strong>{formatTenths(latest.cumulativeTrueReviewedTenths)} true</strong> reviewed ({latest.remainingFlaggedPct}% of queue remaining).
        </p>
      )}
    </div>
  );
}

export function BusinessVisual({
  rows,
  level = 'explorer',
}: {
  rows: BusinessRow[];
  level?: LearningLevel;
}) {
  const cfg = BUSINESS_LEVEL_CONFIG[level];
  const { can3D, reducedMotion } = useCanShow3D();
  const [mode, setMode] = useState<'3d' | '2d'>('2d');
  const [fallback2D, setFallback2D] = useState(false);

  const show3D = can3D && mode === '3d' && !fallback2D;
  const cumProfit = rows[rows.length - 1]?.cumulativeProfitPaise ?? 0;
  const totalWaste = rows.reduce((s, r) => s + r.waste, 0);
  const totalMissed = rows.reduce((s, r) => s + r.missedSales, 0);
  const lastPrints = rows[rows.length - 1]?.prints ?? 25;
  const totalCostINR = cfg.fixedCostINR + lastPrints * cfg.varCostINR;
  const maxY = Math.max(500, totalCostINR + 50, 50 * cfg.priceINR);
  const xAt = (sold: number) => 42 + (sold / 50) * 290;
  const yAt = (inr: number) => 112 - (inr / maxY) * 88;
  const breakEvenSold = Number((totalCostINR / cfg.priceINR).toFixed(1));

  return (
    <div className="artifact-box">
      <div className="row-between" style={{ marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <span className="eyebrow">
          Order book &amp; break-even · ₹{cfg.priceINR} price / ₹{cfg.varCostINR} var / ₹{cfg.fixedCostINR} fixed
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className={`num ${cumProfit < 0 ? 'tone-b' : 'tone-a'}`} style={{ fontWeight: 700 }}>
            Cumulative {formatINR(cumProfit, { showPlus: cumProfit > 0 })}
          </span>
          {can3D && !fallback2D && (
            <button
              type="button"
              className="scene3d-toggle"
              aria-pressed={show3D}
              onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
            >
              {show3D ? '2D chart' : '3D press'}
            </button>
          )}
        </div>
      </div>

      {show3D ? (
        <Suspense
          fallback={
            <div className="scene3d-shell" aria-busy="true">
              <span className="scene3d-caption">Loading 3D print shop…</span>
            </div>
          }
        >
          <PrintShop3D
            rows={rows}
            level={level}
            reducedMotion={reducedMotion}
            onFallback={() => setFallback2D(true)}
          />
        </Suspense>
      ) : (
        <svg
          viewBox="0 0 360 132"
          style={{ width: '100%', maxWidth: '460px', display: 'block', marginBottom: '10px' }}
          role="img"
          aria-label={`Revenue and total cost crossing chart for printing ${lastPrints} sheets. Total cost is ${totalCostINR} rupees; break-even is ${breakEvenSold} sheets sold.`}
        >
          <line x1="42" y1="112" x2="332" y2="112" stroke="#697974" strokeWidth="1.2" />
          <line x1="42" y1="24" x2="42" y2="112" stroke="#ccd5cd" strokeWidth="1" />
          <line x1="42" y1={yAt(totalCostINR)} x2="332" y2={yAt(totalCostINR)} stroke="#a44224" strokeWidth="2.5" strokeDasharray="6 4" />
          <line x1={xAt(0)} y1={yAt(0)} x2={xAt(50)} y2={yAt(50 * cfg.priceINR)} stroke="#006c5f" strokeWidth="2.5" />
          {breakEvenSold <= 50 && (
            <g>
              <circle cx={xAt(breakEvenSold)} cy={yAt(totalCostINR)} r="4.5" fill="#172c29" />
              <text x={xAt(breakEvenSold)} y={yAt(totalCostINR) - 8} textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#172c29">
                BE: {breakEvenSold}
              </text>
            </g>
          )}
          <text x="330" y={yAt(totalCostINR) - 5} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#a44224">
            Cost ₹{totalCostINR}
          </text>
          <text x="42" y="126" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#475c56">0 sold</text>
          <text x="332" y="126" textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#475c56">50 sold</text>
        </svg>
      )}
      <div className="ledger-row" style={{ marginTop: show3D ? '10px' : 0 }}>
        <span>Total wasted sheets (unsold)</span>
        <strong className="num">{totalWaste}</strong>
      </div>
      <div className="ledger-row">
        <span>Total missed sales</span>
        <strong className="num">{totalMissed}</strong>
      </div>
    </div>
  );
}

export function EnergyVisual({
  rows,
  level = 'explorer',
}: {
  rows: EnergyRow[];
  level?: LearningLevel;
}) {
  const cfg = ENERGY_LEVEL_CONFIG[level];
  const { can3D, reducedMotion } = useCanShow3D();
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [fallback2D, setFallback2D] = useState(false);

  const show3D = can3D && mode === '3d' && !fallback2D;
  const maxBar = Math.max(7, cfg.limitKw + 2, ...rows.map((r) => r.requestedKw));

  return (
    <div className="artifact-box">
      <div className="row-between" style={{ marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
        <span className="eyebrow">Hourly load profile · Ceiling {cfg.limitKw} kW</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {rows.length > 0 && (
            <span className="num" style={{ fontWeight: 700 }}>
              Unmet {rows[rows.length - 1]!.cumulativeUnmetKwh} kWh · Deferred {rows[rows.length - 1]!.cumulativeDeferred}
            </span>
          )}
          {can3D && !fallback2D && (
            <button
              type="button"
              className="scene3d-toggle"
              aria-pressed={show3D}
              onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
            >
              {show3D ? '2D bars' : '3D grid'}
            </button>
          )}
        </div>
      </div>

      {show3D ? (
        <Suspense
          fallback={
            <div className="scene3d-shell" aria-busy="true">
              <span className="scene3d-caption">Loading 3D grid…</span>
            </div>
          }
        >
          <PowerGrid3D
            rows={rows}
            level={level}
            reducedMotion={reducedMotion}
            onFallback={() => setFallback2D(true)}
          />
        </Suspense>
      ) : (
        <svg viewBox="0 0 360 120" style={{ width: '100%', maxWidth: '460px', display: 'block' }} role="img" aria-label={`Hourly load bars compared against ${cfg.limitKw} kilowatt ceiling`}>
          <line x1="28" y1={100 - (cfg.limitKw / maxBar) * 80} x2="340" y2={100 - (cfg.limitKw / maxBar) * 80} stroke="#a44224" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="24" y={104 - (cfg.limitKw / maxBar) * 80} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#a44224">{cfg.limitKw}</text>
          {Array.from({ length: cfg.horizon }, (_, i) => {
            const row = rows[i];
            const val = row?.requestedKw ?? cfg.baseKw[i] ?? 2;
            const h = (val / maxBar) * 80;
            const x = 52 + i * 74;
            const over = val > cfg.limitKw;
            return (
              <g key={i}>
                <rect x={x} y={100 - h} width="38" height={h} fill={over ? '#a44224' : '#006c5f'} opacity={row ? 1 : 0.35} />
                <text x={x + 19} y="114" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#475c56">H{i + 1}</text>
                <text x={x + 19} y={95 - h} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#172c29">{val}kW</text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
