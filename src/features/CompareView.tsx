import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { forkBranch, loadRunBundle, updateRunPhase } from '@/application/commands';
import { selectSalaryComparison } from '@/application/selectors';
import { getLabPackage } from '@/content';
import { getCounterfactualRecommendation } from '@/domain/diagnosis';
import { MONTHS_LONG, MONTHS_SHORT, formatINR } from '@/domain/format';
import { SALARY_LEVEL_CONFIG, runSalaryForLevel } from '@/domain/levelConfigs';
import { normalizeRunLevel } from '@/domain/levels';
import { SALARY_BASELINE_PATH } from '@/domain/salary';
import type { BranchRecord, RunRecord } from '@/domain/types';
import { ComparisonChart } from './components/ComparisonChart';
import { LabComparePanel } from './components/LabComparePanel';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function CompareView() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [run, setRun] = useState<RunRecord | null>(null);
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [origBranch, setOrigBranch] = useState<BranchRecord | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [forkStep, setForkStep] = useState<number>(Math.max(1, Number(params.get('forkStep') ?? 1)));
  const [altChoice, setAltChoice] = useState<number>(Number(params.get('alt') ?? 1));
  const [horizon, setHorizon] = useState<number>(Math.max(1, Number(params.get('step') ?? 4)));
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const expConcept = params.get('concept');
  const expRec = run && expConcept ? getCounterfactualRecommendation(run.lab, expConcept) : null;
  const [expPrediction, setExpPrediction] = useState('');
  const [expRevealed, setExpRevealed] = useState(false);
  const [expExplanation, setExpExplanation] = useState('');

  useEffect(() => {
    if (!id) return;
    void loadRunBundle(id).then((bundle) => {
      if (!bundle) {
        setNotFound(true);
        return;
      }
      setRun(bundle.run);
      setBranches(bundle.branches);
      const active =
        bundle.branches.find((b) => b.id === bundle.run.activeBranch) ?? bundle.branches[0] ?? null;
      setOrigBranch(active);
      if (active) {
        const maxH = bundle.run.mode === 'demo' ? 12 : active.choices.length || 1;
        const defaultH = Math.min(
          maxH,
          Number(params.get('step') ?? (bundle.run.mode === 'demo' ? 4 : maxH))
        );
        setHorizon(Math.max(1, defaultH));
        const fs = Math.min(defaultH, Math.max(1, Number(params.get('forkStep') ?? 1)));
        setForkStep(fs);
        const origAtFs = active.choices[fs - 1] ?? 0;
        const paramAlt = params.get('alt');
        if (paramAlt !== null && Number(paramAlt) !== origAtFs) {
          setAltChoice(Number(paramAlt));
        } else {
          setAltChoice(origAtFs === 0 ? 1 : 0);
        }
      }
    });
  }, [id, params]);

  const pkg = run ? getLabPackage(run.lab) : null;

  const effectivePathA = useMemo(() => {
    if (!run || !origBranch) return [];
    if (run.lab === 'salary' && run.mode === 'demo' && horizon > origBranch.choices.length) {
      return [...origBranch.choices, ...SALARY_BASELINE_PATH.slice(origBranch.choices.length, horizon)];
    }
    return origBranch.choices.slice(0, Math.min(origBranch.choices.length, horizon));
  }, [origBranch, run, horizon]);

  const effectivePathB = useMemo(() => {
    const next = effectivePathA.slice();
    const idx = Math.min(forkStep - 1, next.length - 1);
    const scene = pkg?.scenes[idx];
    if (scene && altChoice >= 0 && altChoice < scene.options.length) {
      next[idx] = altChoice;
    }
    return next;
  }, [effectivePathA, forkStep, altChoice, pkg]);

  const diffCount = useMemo(
    () => effectivePathA.filter((v, i) => v !== effectivePathB[i]).length,
    [effectivePathA, effectivePathB]
  );

  const runLevel = run ? normalizeRunLevel(run.level) : 'explorer';
  const salaryCmp = useMemo(() => {
    if (!run || run.lab !== 'salary' || effectivePathA.length === 0) return null;
    if (runLevel === 'explorer') {
      return selectSalaryComparison(effectivePathA, effectivePathB, effectivePathA.length);
    }
    const aRows = runSalaryForLevel(effectivePathA, runLevel);
    const bRows = runSalaryForLevel(effectivePathB, runLevel);
    const differences: number[] = [];
    let firstDivergenceMonth: number | null = null;
    for (let i = 0; i < effectivePathA.length; i++) {
      if (effectivePathA[i] !== effectivePathB[i]) {
        differences.push(i + 1);
        if (firstDivergenceMonth === null) firstDivergenceMonth = i + 1;
      }
    }
    const open = SALARY_LEVEL_CONFIG[runLevel].openingPaise;
    const lastA = aRows[aRows.length - 1];
    const lastB = bRows[bRows.length - 1];
    return {
      horizon: effectivePathA.length,
      firstDivergenceMonth,
      deltaClosePaise: (lastB?.close ?? open) - (lastA?.close ?? open),
      deltaRemainingPaise: (lastB?.remaining ?? 0) - (lastA?.remaining ?? 0),
      aRows,
      bRows,
      differences,
    };
  }, [run, runLevel, effectivePathA, effectivePathB]);

  if (notFound) {
    return (
      <Layout>
        <h1 className="display-h1">Run not found</h1>
        <Link to="/history" className="btn btn-dark">View history</Link>
      </Layout>
    );
  }

  if (!run || !origBranch || !pkg || effectivePathA.length === 0) {
    return <Layout><p className="prose">Loading replay…</p></Layout>;
  }

  const maxHorizon = run.mode === 'demo' ? 12 : origBranch.choices.length;
  const sceneAtFork = pkg.scenes[forkStep - 1]!;
  const origOpt = sceneAtFork.options[effectivePathA[forkStep - 1] ?? 0];
  const altOpt = sceneAtFork.options[effectivePathB[forkStep - 1] ?? 0];
  const stepName =
    run.lab === 'salary'
      ? (MONTHS_LONG[effectivePathA.length - 1] ?? `Month ${effectivePathA.length}`)
      : `Step ${effectivePathA.length}`;
  const forkName =
    run.lab === 'salary'
      ? (MONTHS_LONG[forkStep - 1] ?? `Month ${forkStep}`)
      : sceneAtFork.shortDate;

  const handleSaveAlternative = async () => {
    const created = await forkBranch({
      runId: run.id,
      parentBranchId: origBranch.id,
      forkStep,
      choiceIndex: altChoice,
      label: `${run.lab === 'salary' ? MONTHS_SHORT[forkStep - 1] : sceneAtFork.shortDate}: ${altOpt?.label ?? 'Alternative'}`,
      storageMode: settings.storageMode,
    });
    setBranches((prev) => [...prev, created]);
    setSavedNotice(`Saved fork "${created.label}". Original history was kept untouched.`);
  };

  const handleContinueFromFork = async () => {
    const created = await forkBranch({
      runId: run.id,
      parentBranchId: origBranch.id,
      forkStep,
      choiceIndex: altChoice,
      storageMode: settings.storageMode,
    });
    await updateRunPhase(run.id, { activeBranch: created.id }, settings.storageMode);
    navigate(`/run/${run.id}/step/${origBranch.choices.length}`);
  };

  return (
    <Layout headerMeta={`Comparison Studio · ${String(effectivePathA.length).padStart(2, '0')} of ${pkg.horizon}`}>
      <div className="studio-banner">
        <div className="row-between">
          <p className="eyebrow">
            Replay · {sceneAtFork.title}
            {run.mode === 'demo' ? ' · Guided example' : ''}
          </p>
          <span className="mark-action">
            {diffCount > 1 ? `Exploratory (${diffCount} changes)` : 'Single-variable experiment'}
          </span>
        </div>

        <h1 className="display-h1">
          What if you chose “{altOpt?.label}” in {forkName}?
        </h1>
        <p className="prose">
          Same later choices and events. Only {forkName} changed.
          {run.mode === 'demo' && horizon > 3 && ' (Months 5–12 use the documented baseline fixture.)'}
        </p>
      </div>

      {savedNotice && (
        <div className="banner" role="status" style={{ marginTop: '16px' }}>
          <span>{savedNotice}</span>
        </div>
      )}

      {expRec && (
        <section className="artifact-box" style={{ background: 'var(--panel)', marginBottom: '20px' }} aria-label="Guided controlled experiment">
          <div className="row-between" style={{ marginBottom: '8px' }}>
            <span className="eyebrow">Guided controlled experiment · {expRec.title}</span>
            <span className="mark-action">Prediction → Replay → Explanation → Repair</span>
          </div>
          <p className="prose" style={{ fontSize: '15px', marginBottom: '12px' }}>
            <strong>1. Variable to change:</strong> {expRec.variableToChange}
          </p>
          <label className="field-label" htmlFor="exp-prediction">
            2. {expRec.predictionPrompt}
          </label>
          <input
            id="exp-prediction"
            type="text"
            className="input-text"
            placeholder="Write your prediction before revealing the comparison…"
            value={expPrediction}
            onChange={(e) => setExpPrediction(e.target.value)}
            style={{ marginBottom: '12px' }}
          />
          {!expRevealed ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={expPrediction.trim() === ''}
              onClick={() => setExpRevealed(true)}
            >
              Reveal controlled outcome
            </button>
          ) : (
            <div style={{ borderTop: '1px solid var(--rule)', paddingTop: '12px' }}>
              <label className="field-label" htmlFor="exp-explanation">
                3. {expRec.explanationPrompt}
              </label>
              <input
                id="exp-explanation"
                type="text"
                className="input-text"
                placeholder="Explain in one sentence why the two paths diverged…"
                value={expExplanation}
                onChange={(e) => setExpExplanation(e.target.value)}
                style={{ marginBottom: '12px' }}
              />
              <div className="btn-row">
                <Link to={`/run/${run.id}/repair/${expConcept}`} className="btn btn-primary">
                  4. Continue to interactive repair
                </Link>
                <Link to={`/run/${run.id}/delayed`} className="btn btn-dark">
                  5. Try independent Form C check
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Controls */}
      <div className="artifact-box" style={{ marginTop: '20px' }}>
        <div className="btn-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="btn-row" style={{ minWidth: 0, width: '100%' }}>
            <label style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', maxWidth: '100%', minWidth: 0 }}>
              <span className="eyebrow">Fork {pkg.stepUnit}</span>
              <select
                className="input-select"
                style={{ width: 'auto', maxWidth: '100%', minHeight: '38px', padding: '6px 10px' }}
                value={forkStep}
                onChange={(e) => {
                  const nextFs = Number(e.target.value);
                  setForkStep(nextFs);
                  const origVal = effectivePathA[nextFs - 1] ?? 0;
                  setAltChoice(origVal === 0 ? 1 : 0);
                }}
              >
                {Array.from({ length: effectivePathA.length }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {run.lab === 'salary' ? MONTHS_SHORT[m - 1] : pkg.scenes[m - 1]?.shortDate} · {pkg.scenes[m - 1]?.title}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', maxWidth: '100%', minWidth: 0 }}>
              <span className="eyebrow">Alternative</span>
              <select
                className="input-select"
                style={{ width: 'auto', maxWidth: '100%', minHeight: '38px', padding: '6px 10px' }}
                value={altChoice}
                onChange={(e) => setAltChoice(Number(e.target.value))}
              >
                {sceneAtFork.options.map((opt, idx) => (
                  <option key={opt.id} value={idx} disabled={idx === effectivePathA[forkStep - 1]}>
                    {opt.label}{idx === effectivePathA[forkStep - 1] ? ' (original)' : ''}
                  </option>
                ))}
              </select>
            </label>

            {branches.length > 1 && (
              <label style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', maxWidth: '100%', minWidth: 0 }}>
                <span className="eyebrow">Saved branch</span>
                <select
                  className="input-select"
                  style={{ width: 'auto', maxWidth: '100%', minHeight: '38px', padding: '6px 10px' }}
                  value={origBranch.id}
                  onChange={(e) => {
                    const selected = branches.find((b) => b.id === e.target.value);
                    if (selected) setOrigBranch(selected);
                  }}
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}{b.parentId === null ? ' (original)' : ' (fork)'}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {run.lab === 'salary' && (
            <div className="btn-row">
              <button
                type="button"
                className={`btn btn-ghost ${viewMode === 'chart' ? 'btn-dark' : ''}`}
                style={{ minHeight: '38px', padding: '6px 12px', fontSize: '13px' }}
                aria-pressed={viewMode === 'chart'}
                onClick={() => setViewMode('chart')}
              >
                Chart
              </button>
              <button
                type="button"
                className={`btn btn-ghost ${viewMode === 'table' ? 'btn-dark' : ''}`}
                style={{ minHeight: '38px', padding: '6px 12px', fontSize: '13px' }}
                aria-pressed={viewMode === 'table'}
                onClick={() => setViewMode('table')}
              >
                Table
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: '14px' }}>
          <label className="eyebrow" htmlFor="horizon-scrubber">
            Horizon scrubber: {stepName} ({effectivePathA.length} of {maxHorizon})
          </label>
          <input
            id="horizon-scrubber"
            type="range"
            min={1}
            max={maxHorizon}
            value={effectivePathA.length}
            onChange={(e) => setHorizon(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--pine)', marginTop: '6px' }}
          />
          {run.mode === 'demo' && (
            <div className="btn-row" style={{ marginTop: '8px' }}>
              <button type="button" className="btn btn-ghost" style={{ minHeight: '36px', padding: '4px 10px', fontSize: '13px' }} onClick={() => setHorizon(4)}>
                April (Month 4)
              </button>
              <button type="button" className="btn btn-ghost" style={{ minHeight: '36px', padding: '4px 10px', fontSize: '13px' }} onClick={() => setHorizon(12)}>
                Jump to December fixture
              </button>
            </div>
          )}
        </div>
      </div>

      {run.lab === 'salary' && salaryCmp ? (
        <div className="compare-grid">
          <section className="compare-chart-col" aria-label="Comparison data">
            <div className="row-between">
              <h2 className="ui-h2">Cash position</h2>
              <span className="eyebrow">₹ thousands</span>
            </div>

            {viewMode === 'chart' ? (
              <ComparisonChart
                aRows={salaryCmp.aRows}
                bRows={salaryCmp.bRows}
                openingPaise={SALARY_LEVEL_CONFIG[runLevel].openingPaise}
                labelA={origOpt?.label ?? 'Original'}
                labelB={altOpt?.label ?? 'Alternative'}
                horizon={salaryCmp.horizon}
                highlightMonth={salaryCmp.horizon}
                large={run.mode === 'facilitator'}
              />
            ) : (
              <div className="data-table-wrap" style={{ marginTop: '14px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th className="num-col">Path A close</th>
                      <th className="num-col">Path B close</th>
                      <th className="num-col">B − A</th>
                      <th className="num-col">Obligations A</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salaryCmp.aRows.map((ra, i) => {
                      const rb = salaryCmp.bRows[i]!;
                      const delta = rb.close - ra.close;
                      return (
                        <tr key={ra.month}>
                          <td>{MONTHS_SHORT[ra.month - 1]}</td>
                          <td className={`num-col ${ra.close < 0 ? 'tone-b' : ''}`}>{formatINR(ra.close)}</td>
                          <td className={`num-col ${rb.close < 0 ? 'tone-b' : ''}`}>{formatINR(rb.close)}</td>
                          <td className={`num-col ${delta < 0 ? 'tone-b' : delta > 0 ? 'tone-a' : ''}`}>
                            {formatINR(delta, { showPlus: delta > 0 })}
                          </td>
                          <td className="num-col tone-muted">{formatINR(ra.remaining)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <aside className="compare-aside">
            <p className="eyebrow">{stepName} / B minus A</p>
            <strong className={`compare-delta ${salaryCmp.deltaClosePaise < 0 ? 'tone-b' : 'tone-a'}`}>
              {formatINR(salaryCmp.deltaClosePaise, { showPlus: salaryCmp.deltaClosePaise > 0 })}
            </strong>
            <p className="prose" style={{ marginBottom: '18px', fontSize: '15px' }}>
              {salaryCmp.bRows[salaryCmp.bRows.length - 1]!.close < 0
                ? `Path B would leave you ${formatINR(Math.abs(salaryCmp.bRows[salaryCmp.bRows.length - 1]!.close))} short by ${stepName}.`
                : `First divergence: ${MONTHS_LONG[(salaryCmp.firstDivergenceMonth ?? 1) - 1]}.`}
            </p>
            <div className="ledger-row">
              <span>Path A remaining obligations</span>
              <strong className="num">{formatINR(salaryCmp.aRows[salaryCmp.aRows.length - 1]!.remaining)}</strong>
            </div>
            <div className="ledger-row">
              <span>Path B remaining obligations</span>
              <strong className="num">{formatINR(salaryCmp.bRows[salaryCmp.bRows.length - 1]!.remaining)}</strong>
            </div>
            <div style={{ marginTop: '20px' }}>
              <span className="mark-action">Think ahead</span>
              <h2 className="ui-h2" style={{ marginTop: '10px' }}>
                {salaryCmp.horizon < 12
                  ? 'Which path costs less by December?'
                  : 'Notice how the sign reversed once all obligations settled.'}
              </h2>
            </div>
          </aside>
        </div>
      ) : (
        <LabComparePanel
          lab={run.lab as Exclude<typeof run.lab, 'salary'>}
          level={runLevel}
          pathA={effectivePathA}
          pathB={effectivePathB}
          labelA={origOpt?.label ?? 'Original'}
          labelB={altOpt?.label ?? 'Alternative'}
        />
      )}

      <div className="btn-row">
        <Link to={`/run/${run.id}/step/${origBranch.choices.length || 1}`} className="btn btn-dark">
          Keep original
        </Link>
        {run.mode !== 'demo' && (
          <>
            <button type="button" className="btn" onClick={() => void handleSaveAlternative()}>
              Save alternative
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void handleContinueFromFork()}>
              Continue from here
            </button>
          </>
        )}
      </div>
    </Layout>
  );
}
