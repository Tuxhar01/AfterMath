import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { requestExplanation, type ResolvedExplanation } from '@/adapters/explainClient';
import { loadRunBundle, recordAssessmentAttempt } from '@/application/commands';
import { getPracticeRetryItem } from '@/content/probeBank';
import { formatINR } from '@/domain/format';
import { gradeAttempt } from '@/domain/grading';
import type { AssessmentItem, RunRecord } from '@/domain/types';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function RepairView() {
  const { id, concept } = useParams<{ id: string; concept: string }>();
  const { settings } = useSettings();
  const [run, setRun] = useState<RunRecord | null>(null);
  const [variable, setVariable] = useState<number>(6);
  const [explanationText, setExplanationText] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [resolved, setResolved] = useState<ResolvedExplanation | null>(null);
  const [retryAnswer, setRetryAnswer] = useState('');
  const [retryReason, setRetryReason] = useState('');
  const [retryResult, setRetryResult] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!id) return;
    void loadRunBundle(id).then((bundle) => {
      if (bundle) setRun(bundle.run);
    });
  }, [id]);

  useEffect(() => {
    if (!concept) return;
    if (concept === 'equal_horizon_total') setVariable(6);
    if (concept === 'timing_minimum') setVariable(18000);
    if (concept === 'stock_flow') setVariable(600);
    if (concept === 'base_rate') setVariable(10);
    if (concept === 'contribution_margin') setVariable(25);
    if (concept === 'peak_vs_total') setVariable(1);
    setRevealed(false);
    setExplanationText('');
    setResolved(null);
  }, [concept]);

  const handleReveal = async () => {
    setRevealed(true);
    const exp = await requestExplanation(
      {
        labId: run?.lab ?? 'salary',
        contentVersion: run?.contentVersion ?? '1.0.0',
        conceptId: concept ?? 'equal_horizon_total',
        errorCode: 'repair_probe',
        locale: 'en',
      },
      settings.explainOptIn
    );
    setResolved(exp);
  };

  const backHref = run ? `/run/${run.id}/step/${run.currentStep}` : '/labs';

  const retryItem: AssessmentItem | null =
    run && concept ? getPracticeRetryItem(run.lab, concept) : null;

  const handleRetrySubmit = async () => {
    if (!run || !retryItem || !retryAnswer || !retryReason) return;
    const grade = gradeAttempt(retryItem, retryAnswer, retryReason, false);
    await recordAssessmentAttempt({
      runId: run.id,
      item: retryItem,
      stage: 'retry',
      answer: retryAnswer,
      rationaleId: retryReason,
      confidence: 2,
      unsure: false,
      assisted: true,
      storageMode: settings.storageMode,
    });
    setRetryResult({
      correct: grade.score === 1,
      message:
        grade.score === 1
          ? `Matched both answer and reasoning. (Recorded as assisted practice — does not alter first-attempt scores.) ${retryItem.worked}`
          : `${grade.diagnosticMessage} Reference: ${retryItem.worked}`,
    });
  };

  return (
    <Layout headerMeta="Guided interactive repair">
      <p className="eyebrow">Targeted repair · {concept?.replace(/_/g, ' ')}</p>
      <h1 className="display-h1" style={{ fontSize: 'clamp(30px, 3.8vw, 46px)' }}>
        Move one variable and watch the rule
      </h1>
      <p className="prose" style={{ marginBottom: '24px' }}>
        Adjust the control below (or type directly into the number box), write a quick explanation
        in your own words, and then reveal the worked principle.
      </p>

      <div className="artifact-box" style={{ maxWidth: '720px' }}>
        {concept === 'equal_horizon_total' && (
          <div>
            <label className="field-label" htmlFor="repair-num">
              Duration of ₹2,000 monthly instalments (months)
            </label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              <input
                type="range"
                aria-label="Duration of monthly instalments in months"
                min={1}
                max={12}
                value={variable}
                onChange={(e) => setVariable(Number(e.target.value))}
                style={{ flex: 1, accentColor: 'var(--pine)' }}
              />
              <input
                id="repair-num"
                type="number"
                min={1}
                max={12}
                value={variable}
                onChange={(e) => setVariable(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                className="input-text num"
                style={{ width: '96px' }}
              />
            </div>
            <div className="ledger-row">
              <span>{variable} × ₹2,000 instalments</span>
              <strong className="num">{formatINR(variable * 200_000)}</strong>
            </div>
            <div className="ledger-row">
              <span>Upfront reference price</span>
              <strong className="num">₹21,000</strong>
            </div>
            <div className="ledger-row ledger-row--strong">
              <span>Difference (instalments − upfront)</span>
              <span className={`num ${variable * 2000 > 21000 ? 'tone-b' : 'tone-a'}`}>
                {formatINR((variable * 2000 - 21000) * 100, { showPlus: variable * 2000 > 21000 })}
              </span>
            </div>
          </div>
        )}

        {concept === 'timing_minimum' && (
          <div>
            <label className="field-label" htmlFor="repair-num">
              Bill arriving BEFORE next income (₹)
            </label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              <input
                type="range"
                aria-label="Bill arriving before next income in rupees"
                min={0}
                max={26000}
                step={500}
                value={variable}
                onChange={(e) => setVariable(Number(e.target.value))}
                style={{ flex: 1, accentColor: 'var(--pine)' }}
              />
              <input
                id="repair-num"
                type="number"
                min={0}
                max={26000}
                step={500}
                value={variable}
                onChange={(e) => setVariable(Math.max(0, Number(e.target.value) || 0))}
                className="input-text num"
                style={{ width: '120px' }}
              />
            </div>
            <div className="ledger-row"><span>Opening + Income − Essentials</span><strong className="num">₹18,000</strong></div>
            <div className="ledger-row"><span>Lowest point right after bill</span><strong className={`num ${18000 - variable < 0 ? 'tone-b' : 'tone-a'}`}>{formatINR((18000 - variable) * 100)}</strong></div>
            <div className="ledger-row ledger-row--strong"><span>Status</span><span>{18000 - variable < 0 ? 'Funding gap before refill' : 'Stays above ₹0'}</span></div>
          </div>
        )}

        {concept === 'stock_flow' && (
          <div>
            <label className="field-label" htmlFor="repair-num">Tank capacity (L)</label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              <input type="range" aria-label="Tank capacity in litres" min={500} max={800} step={20} value={variable} onChange={(e) => setVariable(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--pine)' }} />
              <input id="repair-num" type="number" min={500} max={800} step={20} value={variable} onChange={(e) => setVariable(Math.max(500, Number(e.target.value) || 500))} className="input-text num" style={{ width: '100px' }} />
            </div>
            <div className="ledger-row"><span>Opening 500 L + Inflow 200 L</span><strong className="num">700 L</strong></div>
            <div className="ledger-row"><span>Overflow spilled before use</span><strong className="num tone-b">{Math.max(0, 700 - variable)} L</strong></div>
            <div className="ledger-row ledger-row--strong"><span>Available water after cap</span><span className="num">{Math.min(700, variable)} L</span></div>
          </div>
        )}

        {concept === 'base_rate' && (
          <div>
            <label className="field-label" htmlFor="repair-num">False-story prevalence in 1,000 archive (%)</label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              <input type="range" aria-label="False-story prevalence percentage" min={1} max={50} value={variable} onChange={(e) => setVariable(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--pine)' }} />
              <input id="repair-num" type="number" min={1} max={50} value={variable} onChange={(e) => setVariable(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className="input-text num" style={{ width: '96px' }} />
            </div>
            {(() => {
              const falseCount = variable * 10;
              const trueCount = 1000 - falseCount;
              const flaggedFalse = Math.round(falseCount * 0.9);
              const flaggedTrue = Math.round(trueCount * 0.2);
              const total = flaggedFalse + flaggedTrue;
              return (
                <>
                  <div className="ledger-row"><span>Broad flags (90% detection, 20% false alarm)</span><strong className="num">{flaggedFalse} false / {flaggedTrue} true</strong></div>
                  <div className="ledger-row ledger-row--strong"><span>Queue precision</span><span className="num">{Math.round((flaggedFalse / total) * 100)}%</span></div>
                </>
              );
            })()}
          </div>
        )}

        {concept === 'contribution_margin' && (
          <div>
            <label className="field-label" htmlFor="repair-num">Sheets printed (demand fixed at 20)</label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              <input type="range" aria-label="Sheets printed" min={10} max={50} step={5} value={variable} onChange={(e) => setVariable(Number(e.target.value))} style={{ flex: 1, accentColor: 'var(--pine)' }} />
              <input id="repair-num" type="number" min={10} max={50} value={variable} onChange={(e) => setVariable(Math.max(10, Number(e.target.value) || 10))} className="input-text num" style={{ width: '96px' }} />
            </div>
            {(() => {
              const sold = Math.min(20, variable);
              const waste = Math.max(0, variable - 20);
              const profit = sold * 10 - variable * 6 - 100;
              return (
                <>
                  <div className="ledger-row"><span>Revenue ({sold} sold × ₹10)</span><strong className="num tone-a">{formatINR(sold * 1000)}</strong></div>
                  <div className="ledger-row"><span>Waste ({waste} unsold × ₹6)</span><strong className="num tone-b">{formatINR(-waste * 600)}</strong></div>
                  <div className="ledger-row ledger-row--strong"><span>Day profit (after ₹100 fixed)</span><span className={`num ${profit < 0 ? 'tone-b' : 'tone-a'}`}>{formatINR(profit * 100)}</span></div>
                </>
              );
            })()}
          </div>
        )}

        {concept === 'peak_vs_total' && (
          <div>
            <label className="field-label" htmlFor="repair-num">Move the 2 kW job to window (Hour 1–4)</label>
            <div className="btn-row" style={{ margin: '10px 0' }}>
              {[1, 2, 3, 4].map((h) => (
                <button key={h} type="button" className={`btn ${variable === h ? 'btn-dark' : ''}`} onClick={() => setVariable(h)}>
                  Hour {h} (base {[2, 5, 4, 1][h - 1]} kW)
                </button>
              ))}
            </div>
            {(() => {
              const req = [2, 5, 4, 1][variable - 1]! + 2;
              const unmet = Math.max(0, req - 5);
              return (
                <div className="ledger-row ledger-row--strong">
                  <span>Hour {variable} requested / unmet</span>
                  <span className={`num ${unmet > 0 ? 'tone-b' : 'tone-a'}`}>
                    {req} kW requested · {unmet} kW unmet (limit 5 kW)
                  </span>
                </div>
              );
            })()}
          </div>
        )}

        <div style={{ marginTop: '20px' }}>
          <label className="field-label" htmlFor="repair-explain">
            Before revealing: in one sentence, what changed as you moved the variable?
          </label>
          <input
            id="repair-explain"
            type="text"
            className="input-text"
            placeholder="Write your observation locally (never uploaded)…"
            value={explanationText}
            onChange={(e) => setExplanationText(e.target.value)}
          />
        </div>

        <div className="btn-row" style={{ marginTop: '18px' }}>
          <button type="button" className="btn btn-primary" onClick={() => void handleReveal()}>
            Reveal worked explanation
          </button>
          <Link to={backHref} className="btn btn-dark">Return to run</Link>
        </div>

        {revealed && resolved && (
          <div style={{ marginTop: '20px', borderTop: '1px solid var(--rule)', paddingTop: '16px' }} aria-live="polite">
            <div className="row-between" style={{ marginBottom: '8px' }}>
              <span className="eyebrow">Worked principle</span>
              <span className="mark-action">Source: {resolved.source}</span>
            </div>
            <p className="prose" style={{ color: 'var(--ink)', marginBottom: '10px' }}>{resolved.analogyText}</p>
            <p className="field-hint"><strong>Check yourself:</strong> {resolved.questionText}</p>
            {resolved.note && <p className="field-hint" style={{ marginTop: '6px' }}>{resolved.note}</p>}
          </div>
        )}
      </div>

      {revealed && retryItem && (
        <div className="artifact-box" style={{ maxWidth: '720px', marginTop: '24px' }}>
          <p className="eyebrow">Assisted retry check (does not overwrite first attempts)</p>
          <p style={{ fontSize: '16px', fontWeight: 600, margin: '8px 0 14px' }}>{retryItem.prompt}</p>
          <fieldset className="choice-fieldset">
            <legend>Answer {retryItem.unit ? `(${retryItem.unit})` : ''}</legend>
            {retryItem.options.map((opt) => (
              <label key={opt} className={`choice-row ${retryAnswer === opt ? 'choice-row--selected' : ''}`}>
                <input type="radio" name="retry-answer" value={opt} checked={retryAnswer === opt} onChange={() => setRetryAnswer(opt)} />
                <span className="choice-body"><strong>{opt}{retryItem.unit && !opt.includes(' ') ? ` ${retryItem.unit}` : ''}</strong></span>
              </label>
            ))}
          </fieldset>
          <fieldset className="choice-fieldset">
            <legend>Reasoning</legend>
            {Object.entries(retryItem.reasons).map(([rid, label]) => (
              <label key={rid} className={`choice-row ${retryReason === rid ? 'choice-row--selected' : ''}`}>
                <input type="radio" name="retry-reason" value={rid} checked={retryReason === rid} onChange={() => setRetryReason(rid)} />
                <span className="choice-body">{label}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!retryAnswer || !retryReason}
            onClick={() => void handleRetrySubmit()}
          >
            Check retry
          </button>
          {retryResult && (
            <div className={`banner ${retryResult.correct ? '' : 'banner--warn'}`} style={{ marginTop: '14px' }} role="status">
              <span>{retryResult.message}</span>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
