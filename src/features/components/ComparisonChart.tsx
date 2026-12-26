import { MONTHS_SHORT, formatAxisThousands, formatINR } from '@/domain/format';
import { SALARY_OPENING_PAISE, type SalaryRowDetailed } from '@/domain/salary';

interface ComparisonChartProps {
  aRows: SalaryRowDetailed[];
  bRows?: SalaryRowDetailed[];
  openingPaise?: number;
  labelA?: string;
  labelB?: string;
  horizon?: number;
  highlightMonth?: number;
  large?: boolean;
}

/**
 * Calibrated SVG comparison chart matching brief/Study.html:
 * - Locked scale including zero
 * - Straight segments, no smoothed overshoot
 * - Funding gap (< 0) shaded and explicitly labeled in text
 * - Distinct stroke dash + shape markers (● A, ■ B) so never color-only
 */
export function ComparisonChart({
  aRows,
  bRows,
  openingPaise = SALARY_OPENING_PAISE,
  labelA = 'Path A',
  labelB = 'Path B',
  horizon,
  highlightMonth,
  large = false,
}: ComparisonChartProps) {
  const effectiveHorizon = horizon ?? aRows.length;
  const shownA = aRows.slice(0, effectiveHorizon);
  const shownB = bRows ? bRows.slice(0, effectiveHorizon) : undefined;

  const allValues = [
    openingPaise,
    0,
    ...shownA.map((r) => r.close),
    ...(shownB ? shownB.map((r) => r.close) : []),
  ];
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const stepPaise = rawMax - rawMin > 4_000_000 ? 1_600_000 : 800_000;
  const yMin = rawMin < 0 ? Math.floor(rawMin / stepPaise) * stepPaise : 0;
  const yMax = Math.max(2_400_000, Math.ceil(rawMax / stepPaise) * stepPaise);
  const ySpan = yMax - yMin || 1;

  const width = 600;
  const height = large ? 360 : 318;
  const left = 60;
  const right = 560;
  const top = 28;
  const bottom = height - 48;
  const plotH = bottom - top;

  const xAt = (idx: number) =>
    effectiveHorizon === 0 ? left : left + (idx / effectiveHorizon) * (right - left);
  const yAt = (paise: number) => bottom - ((paise - yMin) / ySpan) * plotH;

  const zeroY = yAt(0);

  const aPoints = [
    { x: xAt(0), y: yAt(openingPaise), value: openingPaise },
    ...shownA.map((r, i) => ({ x: xAt(i + 1), y: yAt(r.close), value: r.close })),
  ];
  const bPoints = shownB
    ? [
        { x: xAt(0), y: yAt(openingPaise), value: openingPaise },
        ...shownB.map((r, i) => ({ x: xAt(i + 1), y: yAt(r.close), value: r.close })),
      ]
    : null;

  const polyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const yTicks: number[] = [];
  for (let v = yMin; v <= yMax; v += stepPaise) {
    yTicks.push(v);
  }
  if (!yTicks.includes(0)) yTicks.push(0);
  yTicks.sort((a, b) => b - a);

  const lastA = aPoints[aPoints.length - 1]!;
  const lastB = bPoints ? bPoints[bPoints.length - 1]! : null;
  const focusX = highlightMonth ? xAt(highlightMonth) : lastA.x;

  const ariaLabel = lastB
    ? `${labelA} ends at ${formatINR(lastA.value)}. ${labelB} ends at ${formatINR(lastB.value)}.`
    : `${labelA} ends at ${formatINR(lastA.value)}.`;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', display: 'block', margin: '12px 0' }}
        role="img"
        aria-label={ariaLabel}
      >
        <g fontFamily="IBM Plex Mono, monospace" fontSize="13" fill="#49615a">
          {yMin < 0 && (
            <rect
              x={left}
              y={zeroY}
              width={right - left}
              height={Math.max(0, bottom - zeroY)}
              fill="#f2e7dc"
            />
          )}
          {yTicks.map((val) => {
            const y = yAt(val);
            return (
              <g key={val}>
                <line
                  x1={left}
                  y1={y}
                  x2={right}
                  y2={y}
                  stroke={val === 0 ? '#697974' : '#ccd5cd'}
                  strokeWidth={val === 0 ? 1.5 : 1}
                />
                <text x={left - 10} y={y + 4} textAnchor="end">
                  {formatAxisThousands(val)}
                </text>
              </g>
            );
          })}
          {yMin < 0 && (
            <text x={right - 8} y={bottom - 6} textAnchor="end" fontSize="11" fill="#8a351b">
              Funding gap (below ₹0)
            </text>
          )}
          <line
            x1={focusX}
            y1={top - 10}
            x2={focusX}
            y2={bottom}
            stroke="#85978e"
            strokeDasharray="3 5"
          />
          <path
            d={polyline(aPoints)}
            fill="none"
            stroke="#006c5f"
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          {bPoints && (
            <path
              d={polyline(bPoints)}
              fill="none"
              stroke="#a44224"
              strokeWidth={3.5}
              strokeDasharray="10 6"
              strokeLinejoin="round"
            />
          )}
          <circle cx={lastA.x} cy={lastA.y} r="6.5" fill="#006c5f" />
          {lastB && (
            <rect x={lastB.x - 6.5} y={lastB.y - 6.5} width="13" height="13" fill="#a44224" />
          )}
          <g textAnchor="middle">
            <text x={xAt(0)} y={height - 16}>
              Start
            </text>
            {shownA.map((r, i) => {
              const showTick = effectiveHorizon <= 6 || (i + 1) % 2 === 0 || i + 1 === effectiveHorizon;
              if (!showTick) return null;
              return (
                <text key={r.month} x={xAt(i + 1)} y={height - 16}>
                  {MONTHS_SHORT[r.month - 1]}
                </text>
              );
            })}
          </g>
        </g>
      </svg>
      <div className="row-between" style={{ fontSize: '14px' }}>
        <span className="num tone-a" style={{ fontWeight: 700 }}>
          ● A &nbsp;{labelA} &nbsp;{formatINR(lastA.value)}
        </span>
        {lastB && (
          <span className="num tone-b" style={{ fontWeight: 700 }}>
            ■ B &nbsp;{labelB} &nbsp;{formatINR(lastB.value)}
          </span>
        )}
      </div>
    </div>
  );
}
