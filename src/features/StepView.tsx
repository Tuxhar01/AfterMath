import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  commitStepDecision,
  getDraft,
  loadRunBundle,
  saveDraft,
  updateRunPhase,
} from '@/application/commands';
import { getLabPackage } from '@/content';
import {
  SALARY_LEVEL_CONFIG,
  getLabConditionLabel,
  runBusinessForLevel,
  runEnergyForLevel,
  runNewsForLevel,
  runSalaryForLevel,
  runWaterForLevel,
} from '@/domain/levelConfigs';
import { formatINR, formatTenths } from '@/domain/format';
import { LEVEL_DEFS, getLevelHorizon, normalizeRunLevel } from '@/domain/levels';
import type { BusinessRow, EnergyRow, NewsRow, WaterRow } from '@/domain/labs';
import type { AttemptRecord, BranchRecord, Confidence, RunRecord } from '@/domain/types';
import { BusinessVisual, EnergyVisual, NewsVisual, WaterVisual } from './components/LabVisuals';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function StepView() {
  const { id, n } = useParams<{ id: string; n: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const stepNum = Math.max(1, Number(n ?? 1));

  const [run, setRun] = useState<RunRecord | null>(null);
  const [branch, setBranch] = useState<BranchRecord | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [notFound, setNotFound] = useState(false);

  const [choiceIndex, setChoiceIndex] = useState<number | null>(null);
  const [prediction, setPrediction] = useState('');
  const [rationaleId, setRationaleId] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [facilitatorRevealed, setFacilitatorRevealed] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const stepKey = `${id ?? ''}:${stepNum}`;
  const [activeKey, setActiveKey] = useState(stepKey);
  if (activeKey !== stepKey) {
    setActiveKey(stepKey);
    setErrorMsg(null);
    setFacilitatorRevealed(false);
    setChoiceIndex(null);
    setPrediction('');
    setRationaleId(null);
    setConfidence(null);
    setUnsure(false);
  }
  const commandIdRef = useRef<string>(
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `cmd_${Date.now()}`
  );
  const userTouchedRef = useRef(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    userTouchedRef.current = false;
    window.scrollTo({ top: 0, behavior: 'auto' });
    commandIdRef.current =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    void loadRunBundle(id).then(async (bundle) => {
      if (cancelled) return;
      if (!bundle) {
        setNotFound(true);
        return;
      }
      setRun(bundle.run);
      const active =
        bundle.branches.find((b) => b.id === bundle.run.activeBranch) ?? bundle.branches[0] ?? null;
      setBranch(active);
      setAttempts(bundle.attempts);

      if (active && active.choices.length < stepNum) {
        const draft = await getDraft(active.id, stepNum);
        if (cancelled || userTouchedRef.current) return;
        if (draft) {
          setChoiceIndex(draft.choiceIndex);
          setPrediction(draft.prediction);
          setRationaleId(draft.rationaleId);
          setConfidence(draft.confidence);
          setUnsure(draft.unsure);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id, stepNum]);

  const persistDraft = (patch: Partial<{ choiceIndex: number | null; prediction: string; rationaleId: string | null; confidence: Confidence | null; unsure: boolean }>) => {
    userTouchedRef.current = true;
    if (!run || !branch || branch.choices.length >= stepNum) return;
    const next = {
      id: `${branch.id}:${stepNum}`,
      runId: run.id,
      branchId: branch.id,
      step: stepNum,
      choiceIndex: patch.choiceIndex !== undefined ? patch.choiceIndex : choiceIndex,
      prediction: patch.prediction !== undefined ? patch.prediction : prediction,
      rationaleId: patch.rationaleId !== undefined ? patch.rationaleId : rationaleId,
      confidence: patch.confidence !== undefined ? patch.confidence : confidence,
      unsure: patch.unsure !== undefined ? patch.unsure : unsure,
      updatedAt: new Date().toISOString(),
    };
    void saveDraft(next, run.mode, settings.storageMode);
  };

  const pkg = run ? getLabPackage(run.lab) : null;
  const effectiveHorizon = run && pkg ? getLevelHorizon(run.lab, run.level) : 0;
  const scene = pkg?.scenes[stepNum - 1] ?? null;
  const isCommitted = Boolean(branch && branch.choices.length >= stepNum);
  const committedChoice = isCommitted && branch ? branch.choices[stepNum - 1] : undefined;

  const runLevel = run ? normalizeRunLevel(run.level) : 'explorer';
  const salaryRows = useMemo(() => {
    if (!run || !branch || run.lab !== 'salary') return [];
    const upto = branch.choices.slice(0, Math.min(branch.choices.length, stepNum));
    return runSalaryForLevel(upto, runLevel);
  }, [run, branch, stepNum, runLevel]);

  const waterRows = useMemo<WaterRow[]>(() => {
    if (!run || !branch || run.lab !== 'water') return [];
    return runWaterForLevel(branch.choices.slice(0, Math.min(branch.choices.length, stepNum)), runLevel);
  }, [run, branch, stepNum, runLevel]);

  const newsRows = useMemo<NewsRow[]>(() => {
    if (!run || !branch || run.lab !== 'news') return [];
    return runNewsForLevel(branch.choices.slice(0, Math.min(branch.choices.length, stepNum)), runLevel);
  }, [run, branch, stepNum, runLevel]);

  const bizRows = useMemo<BusinessRow[]>(() => {
    if (!run || !branch || run.lab !== 'business') return [];
    return runBusinessForLevel(branch.choices.slice(0, Math.min(branch.choices.length, stepNum)), runLevel);
  }, [run, branch, stepNum, runLevel]);

  const energyRows = useMemo<EnergyRow[]>(() => {
    if (!run || !branch || run.lab !== 'energy') return [];
    return runEnergyForLevel(branch.choices.slice(0, Math.min(branch.choices.length, stepNum)), runLevel);
  }, [run, branch, stepNum, runLevel]);

  if (notFound) {
    return (
      <Layout>
        <h1 className="display-h1">Run not found</h1>
        <p className="prose">Deep links require a run saved in this browser profile.</p>
        <div className="btn-row" style={{ marginTop: '20px' }}>
          <Link to="/history" className="btn btn-dark">History</Link>
          <Link to="/labs" className="btn btn-primary">New lab</Link>
        </div>
      </Layout>
    );
  }

  if (!run || !branch || !pkg || !scene) {
    return <Layout><p className="prose">Loading decision desk…</p></Layout>;
  }

  const openingPaise =
    run.lab === 'salary'
      ? stepNum <= 1
        ? SALARY_LEVEL_CONFIG[runLevel].openingPaise
        : (salaryRows[stepNum - 2]?.close ?? SALARY_LEVEL_CONFIG[runLevel].openingPaise)
      : 0;
  const activeObligations =
    run.lab === 'salary' && stepNum > 1
      ? (salaryRows[stepNum - 2]?.activeObligations ?? []).filter((o) => o.remainingMonths > 0)
      : [];

  const lastPrediction = attempts
    .filter(
      (a) =>
        a.stage === 'prediction' &&
        a.branchId === branch.id &&
        a.itemId === `${run.lab}-step-${stepNum}`
    )
    .slice(-1)[0];

  const trimmedPred = prediction.trim();
  const isPredictionNumeric =
    trimmedPred !== '' && Number.isFinite(Number(trimmedPred.replace(/,/g, '')));
  const predictionInvalid = !unsure && trimmedPred !== '' && !isPredictionNumeric;

  const handleChoiceSelect = (idx: number) => {
    if (choiceIndex !== idx) {
      // P03: changing choice clears stale prediction
      setChoiceIndex(idx);
      setPrediction('');
      persistDraft({ choiceIndex: idx, prediction: '' });
    }
  };

  const canCommit =
    choiceIndex !== null &&
    (unsure || (isPredictionNumeric && rationaleId !== null && confidence !== null));

  const handleCommit = async () => {
    if (!canCommit || choiceIndex === null || busy) return;
    setBusy(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setErrorMsg(null);
    try {
      const res = await commitStepDecision({
        commandId: commandIdRef.current,
        runId: run.id,
        branchId: branch.id,
        expectedRevision: run.revision,
        step: stepNum,
        choiceIndex,
        prediction,
        rationaleId,
        confidence,
        unsure,
        storageMode: settings.storageMode,
      });
      setRun(res.run);
      setBranch(res.branch);
      const updated = await loadRunBundle(run.id);
      if (updated) setAttempts(updated.attempts);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to commit decision.');
    } finally {
      setBusy(false);
    }
  };

  const handleNext = async () => {
    if (stepNum < effectiveHorizon) {
      await updateRunPhase(run.id, { phase: 'step', currentStep: stepNum + 1 }, settings.storageMode);
      navigate(`/run/${run.id}/step/${stepNum + 1}`);
    } else {
      await updateRunPhase(run.id, { phase: 'transfer', currentStep: effectiveHorizon }, settings.storageMode);
      navigate(`/run/${run.id}/transfer`);
    }
  };

  const isFacilitatorHidden = run.mode === 'facilitator' && !facilitatorRevealed;

  const activeLevel = LEVEL_DEFS[normalizeRunLevel(run.level)];
  return (
    <Layout headerMeta={`${pkg.title} · ${activeLevel.label} · ${String(stepNum).padStart(2, '0')} of ${String(effectiveHorizon).padStart(2, '0')}`}>
      {run.mode === 'demo' && (
        <div className="banner" role="status">
          <span>Guided example mode — uses isolated sample state and never counts as learner evidence.</span>
          <Link to={`/run/${run.id}/compare?step=4&forkStep=1&alt=1`} className="btn btn-ghost" style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px' }}>
            Open comparison
          </Link>
        </div>
      )}

      <div className="ws-workspace">
        {/* Left Zone: Vertical decision timeline (horizontal scroll strip on tablet/mobile) */}
        <nav className="ws-timeline-rail" aria-label="Decision timeline">
          <p className="ws-timeline-heading">Timeline</p>
          {pkg.scenes.slice(0, effectiveHorizon).map((s) => {
            const done = branch.choices.length >= s.step;
            const current = s.step === stepNum;
            const reachable = s.step <= branch.choices.length + 1;
            return (
              <button
                key={s.step}
                type="button"
                disabled={!reachable}
                onClick={() => reachable && navigate(`/run/${run.id}/step/${s.step}`)}
                className={`ws-stage-btn ${current ? 'ws-stage-btn--current' : done ? 'ws-stage-btn--done' : 'ws-stage-btn--future'}`}
                aria-current={current ? 'step' : undefined}
              >
                <span className="ws-stage-num">{String(s.step).padStart(2, '0')}</span>
                <span>{reachable ? s.shortDate : '—'}</span>
                {done && !current && <span className="ws-stage-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        <div>
          <p className="eyebrow">{scene.dateLabel}{isCommitted ? ' · Committed' : ''}</p>
          <h1 className="display-h1" style={{ fontSize: 'clamp(30px, 3.8vw, 46px)', marginBottom: '12px' }}>
            {scene.title}
          </h1>
          <p className="prose" style={{ fontSize: '17px', lineHeight: '27px' }}>
            {scene.narrative}
          </p>

          {/* Artifact card */}
          <div className="artifact-box">
            <div className="row-between" style={{ marginBottom: '10px' }}>
              <strong style={{ fontSize: '15px' }}>{scene.artifactTitle}</strong>
              <span className="eyebrow">{scene.artifactMeta}</span>
            </div>
            {scene.artifactLines.map((line) => (
              <div className="ledger-row" key={line.label}>
                <span className={line.tone === 'muted' ? 'tone-muted' : undefined}>{line.label}</span>
                <strong
                  className={`num ${line.tone === 'pos' ? 'tone-a' : line.tone === 'neg' ? 'tone-b' : line.tone === 'muted' ? 'tone-muted' : ''}`}
                >
                  {line.value}
                </strong>
              </div>
            ))}
          </div>

          {run.lab === 'water' && <WaterVisual rows={waterRows} level={runLevel} />}
          {run.lab === 'news' && <NewsVisual rows={newsRows} level={runLevel} />}
          {run.lab === 'business' && <BusinessVisual rows={bizRows} level={runLevel} />}
          {run.lab === 'energy' && <EnergyVisual rows={energyRows} level={runLevel} />}

          {run.mode === 'facilitator' && (
            <div className="artifact-box" style={{ background: 'var(--panel)' }}>
              <p className="eyebrow">Facilitator discussion prompt</p>
              <p style={{ margin: '6px 0 0', fontWeight: 600 }}>{scene.discussionPrompt}</p>
            </div>
          )}

          {!isCommitted ? (
            <div key={`${run.id}-${branch.id}-${stepNum}`}>
              <fieldset className="choice-fieldset">
                <legend>Choose your decision</legend>
                {scene.options.map((opt, idx) => (
                  <label
                    key={`${stepNum}-${opt.id}`}
                    htmlFor={`choice-${stepNum}-${idx}`}
                    className={`choice-row ${choiceIndex === idx ? 'choice-row--selected' : ''}`}
                  >
                    <input
                      id={`choice-${stepNum}-${idx}`}
                      type="radio"
                      name={`step-choice-${stepNum}`}
                      value={String(idx)}
                      checked={choiceIndex === idx}
                      onChange={() => handleChoiceSelect(idx)}
                    />
                    <span className="choice-body">
                      <span className="choice-label-line">
                        <span>{opt.label}</span>
                        {opt.tag && <span className="choice-tag num">{opt.tag}</span>}
                      </span>
                      <span className="choice-detail">{opt.detail}</span>
                    </span>
                  </label>
                ))}
              </fieldset>

              <div className="artifact-box">
                <label className="field-label" htmlFor="prediction-input">
                  {scene.question}
                </label>
                <div className="input-group">
                  {scene.predictionUnit && <span className="input-unit">{scene.predictionUnit}</span>}
                  <input
                    id="prediction-input"
                    type="text"
                    inputMode="decimal"
                    className="input-text num"
                    aria-invalid={predictionInvalid}
                    aria-describedby={predictionInvalid ? 'prediction-error' : undefined}
                    placeholder={scene.predictionPlaceholder}
                    value={prediction}
                    disabled={unsure}
                    onChange={(e) => {
                      setPrediction(e.target.value);
                      persistDraft({ prediction: e.target.value });
                    }}
                  />
                </div>
                {predictionInvalid && (
                  <p id="prediction-error" className="field-error" role="alert">
                    Enter a valid number (for example, 24000 or −4200), or mark Unsure.
                  </p>
                )}
                <p className="field-hint">{scene.predictionHint}</p>

                <fieldset className="choice-fieldset" style={{ marginBottom: '16px' }}>
                  <legend>Why did you choose this?</legend>
                  {scene.rationaleOptions.map((r) => (
                    <label
                      key={r.id}
                      className={`choice-row ${!unsure && rationaleId === r.id ? 'choice-row--selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`step-rationale-${stepNum}`}
                        checked={!unsure && rationaleId === r.id}
                        onChange={() => {
                          setUnsure(false);
                          setRationaleId(r.id);
                          persistDraft({ unsure: false, rationaleId: r.id });
                        }}
                      />
                      <span className="choice-body">{r.label}</span>
                    </label>
                  ))}
                </fieldset>

                <div className="row-between">
                  <div className="btn-row" role="group" aria-label="Confidence">
                    <span className="eyebrow">Confidence:</span>
                    {([1, 2, 3] as Confidence[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`btn btn-ghost ${confidence === c ? 'btn-dark' : ''}`}
                        style={{ minHeight: '38px', padding: '6px 12px', fontSize: '13px' }}
                        aria-pressed={confidence === c}
                        onClick={() => {
                          setConfidence(c);
                          persistDraft({ confidence: c });
                        }}
                      >
                        {c === 1 ? 'Low' : c === 2 ? 'Medium' : 'High'}
                      </button>
                    ))}
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={unsure}
                      onChange={(e) => {
                        setUnsure(e.target.checked);
                        persistDraft({ unsure: e.target.checked });
                      }}
                      style={{ width: '18px', height: '18px' }}
                    />
                    <span>Unsure</span>
                  </label>
                </div>
              </div>

              {errorMsg && <p className="field-error" role="alert">{errorMsg}</p>}

              <div className="row-between sticky-mobile-action" style={{ marginTop: '20px' }}>
                <span className="field-hint">
                  {canCommit
                    ? 'Ready to commit this step.'
                    : 'Choose an option, enter a prediction + reason + confidence, or mark Unsure.'}
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canCommit || busy}
                  onClick={() => void handleCommit()}
                >
                  {busy ? 'Committing…' : `Commit ${scene.shortDate}`}
                </button>
              </div>
            </div>
          ) : (
            /* RECEIPT VIEW */
            <div className="artifact-box" aria-live="polite" style={{ borderColor: 'var(--pine)' }}>
              <div className="row-between" style={{ marginBottom: '12px' }}>
                <span className="mark-action">Receipt · {scene.shortDate}</span>
                <span className="eyebrow">
                  Chosen: {committedChoice !== undefined ? scene.options[committedChoice]?.label : ''}
                </span>
              </div>

              {isFacilitatorHidden ? (
                <div style={{ padding: '16px 0' }}>
                  <p className="prose">Outcomes are hidden in Facilitator view until you are ready to reveal.</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginTop: '12px' }}
                    onClick={() => setFacilitatorRevealed(true)}
                  >
                    Reveal outcome
                  </button>
                </div>
              ) : (
                <>
                  {run.lab === 'salary' && salaryRows[stepNum - 1] && (() => {
                    const row = salaryRows[stepNum - 1]!;
                    return (
                      <div>
                        <div className="ledger-row receipt-line">
                          <span>Opening balance</span>
                          <strong className="num">{formatINR(row.open)}</strong>
                        </div>
                        <div className="ledger-row receipt-line" style={{ animationDelay: '40ms' }}>
                          <span>Net monthly income</span>
                          <strong className="num tone-a">{formatINR(row.income, { showPlus: true })}</strong>
                        </div>
                        <div className="ledger-row receipt-line" style={{ animationDelay: '80ms' }}>
                          <span>Base essentials</span>
                          <strong className="num tone-b">{formatINR(row.essentials)}</strong>
                        </div>
                        <div className="ledger-row receipt-line" style={{ animationDelay: '120ms' }}>
                          <span>One-time decision change</span>
                          <strong className={`num ${row.net < 0 ? 'tone-b' : row.net > 0 ? 'tone-a' : ''}`}>
                            {formatINR(row.net, { showPlus: row.net > 0 })}
                          </strong>
                        </div>
                        <div className="ledger-row receipt-line" style={{ animationDelay: '160ms' }}>
                          <span>Active recurring obligations</span>
                          <strong className={`num ${row.recurring < 0 ? 'tone-b' : ''}`}>
                            {formatINR(row.recurring)}
                          </strong>
                        </div>
                        <div className="ledger-row ledger-row--strong receipt-line" style={{ animationDelay: '200ms' }}>
                          <span>Closing balance {row.close < 0 ? '(funding gap)' : ''}</span>
                          <span className={`num ${row.close < 0 ? 'tone-b' : 'tone-a'}`}>
                            {formatINR(row.close)}
                          </span>
                        </div>
                        <div className="ledger-row receipt-line" style={{ animationDelay: '240ms' }}>
                          <span>Remaining future recurring obligations</span>
                          <strong className="num">{formatINR(row.remaining)}</strong>
                        </div>
                      </div>
                    );
                  })()}

                  {run.lab === 'water' && waterRows[stepNum - 1] && (() => {
                    const r = waterRows[stepNum - 1]!;
                    return (
                      <div>
                        <div className="ledger-row"><span>Opening + Inflow</span><strong className="num">{r.openL} L + {r.inflowL} L</strong></div>
                        <div className="ledger-row"><span>Overflow spilled (before use)</span><strong className="num tone-b">{r.overflowL} L</strong></div>
                        <div className="ledger-row"><span>Delivered / Unmet</span><strong className="num">{r.deliveredL} L delivered · {r.unmetL} L unmet</strong></div>
                        <div className="ledger-row ledger-row--strong"><span>Closing stock</span><span className="num">{r.closeL} L</span></div>
                      </div>
                    );
                  })()}

                  {run.lab === 'news' && newsRows[stepNum - 1] && (() => {
                    const r = newsRows[stepNum - 1]!;
                    return (
                      <div>
                        <div className="ledger-row"><span>Filter queue size</span><strong className="num">{r.flaggedTotal} ({r.flaggedFalse} false / {r.flaggedTrue} true)</strong></div>
                        <div className="ledger-row"><span>Expected found this round</span><strong className="num">{formatTenths(r.falseFoundTenths)} false · {formatTenths(r.trueReviewedTenths)} true</strong></div>
                        <div className="ledger-row ledger-row--strong"><span>Cumulative expected</span><span className="num">{formatTenths(r.cumulativeFalseFoundTenths)} false · {formatTenths(r.cumulativeTrueReviewedTenths)} true</span></div>
                      </div>
                    );
                  })()}

                  {run.lab === 'business' && bizRows[stepNum - 1] && (() => {
                    const r = bizRows[stepNum - 1]!;
                    return (
                      <div>
                        <div className="ledger-row"><span>Demand revealed / Sold</span><strong className="num">{r.demand} demand · {r.sold} sold</strong></div>
                        <div className="ledger-row"><span>Waste / Missed sales</span><strong className="num">{r.waste} waste · {r.missedSales} missed</strong></div>
                        <div className="ledger-row"><span>Revenue</span><strong className="num tone-a">{formatINR(r.revenuePaise)}</strong></div>
                        <div className="ledger-row"><span>Variable + Fixed cost</span><strong className="num tone-b">{formatINR(-(r.variableCostPaise + r.fixedCostPaise))}</strong></div>
                        <div className="ledger-row ledger-row--strong"><span>Day profit</span><span className={`num ${r.profitPaise < 0 ? 'tone-b' : 'tone-a'}`}>{formatINR(r.profitPaise, { showPlus: r.profitPaise > 0 })}</span></div>
                      </div>
                    );
                  })()}

                  {run.lab === 'energy' && energyRows[stepNum - 1] && (() => {
                    const r = energyRows[stepNum - 1]!;
                    return (
                      <div>
                        <div className="ledger-row"><span>Requested / Delivered</span><strong className="num">{r.requestedKw} kW req · {r.deliveredKw} kW delivered</strong></div>
                        <div className="ledger-row"><span>Unmet this hour</span><strong className={`num ${r.unmetKw > 0 ? 'tone-b' : ''}`}>{r.unmetKw} kW</strong></div>
                        <div className="ledger-row ledger-row--strong"><span>Cumulative unmet / deferred</span><span className="num">{r.cumulativeUnmetKwh} kWh · {r.cumulativeDeferred} deferred</span></div>
                      </div>
                    );
                  })()}

                  {lastPrediction && (
                    <p className="field-hint" style={{ marginTop: '12px' }}>
                      Your prediction:{' '}
                      <strong>
                        {lastPrediction.unsure
                          ? 'Marked unsure'
                          : `${lastPrediction.answer ?? '—'} ${scene.predictionUnit}`}
                      </strong>
                    </p>
                  )}

                  <p className="prose" style={{ marginTop: '12px', fontSize: '15px' }}>
                    <strong>Why this happened:</strong> {scene.causeTemplate}
                  </p>

                  <div className="btn-row" style={{ marginTop: '20px' }}>
                    <button type="button" className="btn btn-primary" onClick={() => void handleNext()}>
                      {stepNum < effectiveHorizon
                        ? `Continue to ${pkg.scenes[stepNum]?.shortDate ?? 'next step'}`
                        : 'Proceed to transfer check'}
                    </button>
                    <Link
                      to={`/run/${run.id}/compare?step=${stepNum}`}
                      className="btn"
                    >
                      Change one decision
                    </Link>
                    {scene.repairConcept && (
                      <Link
                        to={`/run/${run.id}/repair/${scene.repairConcept}`}
                        className="btn btn-ghost"
                      >
                        Interactive repair
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Zone: Contextual evidence rail */}
        <aside className="ws-evidence-rail" aria-label="Position and assumptions">
          <p className="eyebrow">
            {isCommitted && run.lab === 'salary' ? 'Closing balance' : 'Opening balance'}
          </p>
          {run.lab === 'salary' ? (() => {
            const committedRow = isCommitted ? salaryRows[stepNum - 1] : undefined;
            const displayPaise = committedRow ? committedRow.close : openingPaise;
            return (
              <>
                <strong
                  className="num"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-display)',
                    fontSize: '36px',
                    fontWeight: 500,
                    margin: '6px 0 14px',
                    color: displayPaise < 0 ? 'var(--b)' : 'var(--ink)',
                  }}
                >
                  {formatINR(displayPaise)}
                </strong>
                {committedRow && (
                  <div className="ledger-row">
                    <span>Before {scene.shortDate}</span>
                    <strong className="num">{formatINR(openingPaise)}</strong>
                  </div>
                )}
                <div className="ledger-row">
                  <span>Monthly income</span>
                  <strong className="num">{formatINR(SALARY_LEVEL_CONFIG[runLevel].incomePaise, { showPlus: true })}</strong>
                </div>
                <div className="ledger-row">
                  <span>Base essentials</span>
                  <strong className="num">{formatINR(SALARY_LEVEL_CONFIG[runLevel].essentialsPaise)}</strong>
                </div>
                {committedRow && (
                  <div className="ledger-row">
                    <span>Future obligations</span>
                    <strong className="num">{formatINR(committedRow.remaining)}</strong>
                  </div>
                )}
                {activeObligations.length > 0 && (
                  <div style={{ marginTop: '14px' }}>
                    <p className="eyebrow" style={{ marginBottom: '6px' }}>Active commitments</p>
                    {activeObligations.map((o) => (
                      <div className="ledger-row" key={`${o.sourceMonth}-${o.label}`}>
                        <span>{o.label} (M{o.sourceMonth})</span>
                        <strong className="num tone-b">{formatINR(o.monthlyPaise)}/mo</strong>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })() : (
            <p className="prose" style={{ marginTop: '8px', fontSize: '14px' }}>
              {pkg.subtitle}
            </p>
          )}

          <p className="field-hint" style={{ marginTop: '12px' }}>
            <strong>{activeLevel.label} parameters:</strong> {getLabConditionLabel(run.lab, runLevel)}
          </p>
          <div style={{ marginTop: '14px' }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ width: '100%' }}
              aria-expanded={assumptionsOpen}
              onClick={() => setAssumptionsOpen((o) => !o)}
            >
              {assumptionsOpen ? 'Hide assumptions' : 'View assumptions'}
            </button>
            {assumptionsOpen && (
              <ul style={{ paddingLeft: '18px', fontSize: '13px', color: 'var(--muted)', marginTop: '12px' }}>
                {scene.assumptions.map((a) => (
                  <li key={a} style={{ marginBottom: '6px' }}>{a}</li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </Layout>
  );
}
