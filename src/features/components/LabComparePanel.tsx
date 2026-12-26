import { formatINR, formatTenths } from '@/domain/format';
import {
  runBusinessForLevel,
  runEnergyForLevel,
  runNewsForLevel,
  runWaterForLevel,
} from '@/domain/levelConfigs';
import type { LabId, LearningLevel } from '@/domain/types';
import { BusinessVisual, EnergyVisual, NewsVisual, WaterVisual } from './LabVisuals';

interface LabComparePanelProps {
  lab: Exclude<LabId, 'salary'>;
  level?: LearningLevel;
  pathA: number[];
  pathB: number[];
  labelA: string;
  labelB: string;
}

export function LabComparePanel({
  lab,
  level = 'explorer',
  pathA,
  pathB,
  labelA,
  labelB,
}: LabComparePanelProps) {
  if (lab === 'water') {
    const a = runWaterForLevel(pathA, level);
    const b = runWaterForLevel(pathB, level);
    const lastA = a[a.length - 1]!;
    const lastB = b[b.length - 1]!;
    const delta = lastB.closeL - lastA.closeL;
    const ovA = a.reduce((s, r) => s + r.overflowL, 0);
    const ovB = b.reduce((s, r) => s + r.overflowL, 0);
    return (
      <div>
        <div className="compare-grid">
          <section className="compare-chart-col">
            <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Path A ({labelA}) vs Path B ({labelB})</h2>
            <WaterVisual rows={b} level={level} />
            <div className="data-table-wrap" style={{ marginTop: '12px' }}>
              <table className="data-table">
                <thead><tr><th>Day</th><th className="num-col">Path A close</th><th className="num-col">Path B close</th><th className="num-col">B − A</th></tr></thead>
                <tbody>
                  {a.map((ra, i) => {
                    const rb = b[i]!;
                    return (
                      <tr key={ra.step}>
                        <td>Day {ra.step}</td>
                        <td className="num-col">{ra.closeL} L</td>
                        <td className="num-col">{rb.closeL} L</td>
                        <td className="num-col">{rb.closeL - ra.closeL > 0 ? '+' : ''}{rb.closeL - ra.closeL} L</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
          <aside className="compare-aside">
            <p className="eyebrow">Closing stock · B minus A</p>
            <strong className={`compare-delta ${delta < 0 ? 'tone-b' : 'tone-a'}`}>
              {delta > 0 ? '+' : ''}{delta} L
            </strong>
            <div className="ledger-row"><span>Overflow A</span><strong className="num">{ovA} L</strong></div>
            <div className="ledger-row"><span>Overflow B</span><strong className="num">{ovB} L</strong></div>
          </aside>
        </div>
      </div>
    );
  }

  if (lab === 'news') {
    const a = runNewsForLevel(pathA, level);
    const b = runNewsForLevel(pathB, level);
    const lastA = a[a.length - 1]!;
    const lastB = b[b.length - 1]!;
    const deltaFalse = lastB.cumulativeFalseFoundTenths - lastA.cumulativeFalseFoundTenths;
    return (
      <div className="compare-grid">
        <section className="compare-chart-col">
          <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Path B ({labelB}) evidence matrix</h2>
          <NewsVisual rows={b} level={level} />
        </section>
        <aside className="compare-aside">
          <p className="eyebrow">Expected false found · B minus A</p>
          <strong className={`compare-delta ${deltaFalse < 0 ? 'tone-b' : 'tone-a'}`}>
            {deltaFalse > 0 ? '+' : ''}{formatTenths(deltaFalse)}
          </strong>
          <div className="ledger-row"><span>True reviewed A</span><strong className="num">{formatTenths(lastA.cumulativeTrueReviewedTenths)}</strong></div>
          <div className="ledger-row"><span>True reviewed B</span><strong className="num">{formatTenths(lastB.cumulativeTrueReviewedTenths)}</strong></div>
        </aside>
      </div>
    );
  }

  if (lab === 'business') {
    const a = runBusinessForLevel(pathA, level);
    const b = runBusinessForLevel(pathB, level);
    const lastA = a[a.length - 1]!;
    const lastB = b[b.length - 1]!;
    const delta = lastB.cumulativeProfitPaise - lastA.cumulativeProfitPaise;
    return (
      <div className="compare-grid">
        <section className="compare-chart-col">
          <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Path B ({labelB}) break-even view</h2>
          <BusinessVisual rows={b} level={level} />
          <div className="data-table-wrap" style={{ marginTop: '12px' }}>
            <table className="data-table">
              <thead><tr><th>Day</th><th className="num-col">Path A profit</th><th className="num-col">Path B profit</th><th className="num-col">B − A</th></tr></thead>
              <tbody>
                {a.map((ra, i) => {
                  const rb = b[i]!;
                  const d = rb.profitPaise - ra.profitPaise;
                  return (
                    <tr key={ra.step}>
                      <td>Day {ra.step}</td>
                      <td className="num-col">{formatINR(ra.profitPaise)}</td>
                      <td className="num-col">{formatINR(rb.profitPaise)}</td>
                      <td className="num-col">{formatINR(d, { showPlus: d > 0 })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="compare-aside">
          <p className="eyebrow">Cumulative profit · B minus A</p>
          <strong className={`compare-delta ${delta < 0 ? 'tone-b' : 'tone-a'}`}>
            {formatINR(delta, { showPlus: delta > 0 })}
          </strong>
          <div className="ledger-row"><span>Path A cumulative</span><strong className="num">{formatINR(lastA.cumulativeProfitPaise)}</strong></div>
          <div className="ledger-row"><span>Path B cumulative</span><strong className="num">{formatINR(lastB.cumulativeProfitPaise)}</strong></div>
        </aside>
      </div>
    );
  }

  const a = runEnergyForLevel(pathA, level);
  const b = runEnergyForLevel(pathB, level);
  const lastA = a[a.length - 1]!;
  const lastB = b[b.length - 1]!;
  const deltaUnmet = lastB.cumulativeUnmetKwh - lastA.cumulativeUnmetKwh;
  return (
    <div className="compare-grid">
      <section className="compare-chart-col">
        <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Path B ({labelB}) load profile</h2>
        <EnergyVisual rows={b} level={level} />
      </section>
      <aside className="compare-aside">
        <p className="eyebrow">Unmet energy · B minus A</p>
        <strong className={`compare-delta ${deltaUnmet > 0 ? 'tone-b' : 'tone-a'}`}>
          {deltaUnmet > 0 ? '+' : ''}{deltaUnmet} kWh
        </strong>
        <div className="ledger-row"><span>Deferred jobs A</span><strong className="num">{lastA.cumulativeDeferred}</strong></div>
        <div className="ledger-row"><span>Deferred jobs B</span><strong className="num">{lastB.cumulativeDeferred}</strong></div>
      </aside>
    </div>
  );
}
