import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { loadRunBundle, recordAssessmentAttempt, skipBaseline, updateRunPhase } from '@/application/commands';
import { getItemsForForm, getLabPackage } from '@/content';
import type { Confidence, RunRecord } from '@/domain/types';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function BaselineView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [run, setRun] = useState<RunRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [itemIdx, setItemIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [rationaleId, setRationaleId] = useState('');
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    void loadRunBundle(id).then((bundle) => {
      if (!bundle) {
        setNotFound(true);
        return;
      }
      setRun(bundle.run);
    });
  }, [id]);

  if (notFound) {
    return (
      <Layout>
        <h1 className="display-h1">Run not found</h1>
        <p className="prose">This run is not stored in this browser profile.</p>
        <div className="btn-row" style={{ marginTop: '20px' }}>
          <Link to="/history" className="btn btn-dark">View history</Link>
          <Link to="/labs" className="btn btn-primary">Start a new lab</Link>
        </div>
      </Layout>
    );
  }

  if (!run) {
    return <Layout><p className="prose">Loading baseline check…</p></Layout>;
  }

  const pkg = getLabPackage(run.lab);
  const form = run.form === 'AB' ? 'A' : 'B';
  const items = getItemsForForm(run.lab, form, true);
  const current = items[itemIdx];

  const handleSkip = async () => {
    setBusy(true);
    try {
      await skipBaseline(run.id, run.revision, settings.storageMode);
      navigate(`/run/${run.id}/step/1`);
    } finally {
      setBusy(false);
    }
  };

  const canSubmit = unsure || (answer !== '' && rationaleId !== '' && confidence !== null);

  const handleSubmit = async () => {
    if (!current || !canSubmit) return;
    setBusy(true);
    try {
      await recordAssessmentAttempt({
        runId: run.id,
        item: current,
        stage: 'baseline',
        answer: unsure ? null : answer,
        rationaleId: unsure ? null : rationaleId,
        confidence: unsure ? confidence : confidence,
        unsure,
        storageMode: settings.storageMode,
      });

      setAnswer('');
      setRationaleId('');
      setConfidence(null);
      setUnsure(false);

      if (itemIdx + 1 < items.length) {
        setItemIdx(itemIdx + 1);
      } else {
        await updateRunPhase(run.id, { phase: 'step', currentStep: 1 }, settings.storageMode);
        navigate(`/run/${run.id}/step/1`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout headerMeta={`${pkg.title} · Baseline`}>
      <div className="row-between" style={{ marginBottom: '12px' }}>
        <p className="eyebrow">
          Quick baseline · Item {itemIdx + 1} of {items.length} · Form {form}
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => void handleSkip()} disabled={busy}>
          Skip baseline
        </button>
      </div>
      <h1 className="display-h1" style={{ fontSize: 'clamp(30px, 3.5vw, 44px)' }}>
        Before we begin, what feels intuitive?
      </h1>
      <p className="prose" style={{ marginBottom: '24px' }}>
        No hints or feedback are shown during this check. Skipping is fine — we will simply withhold
        before/after paired gain from your report.
      </p>

      {current && (
        <div className="artifact-box" style={{ maxWidth: '760px' }}>
          <p className="eyebrow" style={{ marginBottom: '8px' }}>
            {current.isApplied ? 'Applied question' : `Question ${itemIdx + 1}`}
          </p>
          <p style={{ fontSize: '18px', lineHeight: '28px', margin: '0 0 20px', color: 'var(--ink)' }}>
            {current.prompt}
          </p>

          <fieldset className="choice-fieldset">
            <legend>Choose an answer {current.unit ? `(${current.unit})` : ''}</legend>
            {current.options.map((opt) => (
              <label
                key={opt}
                className={`choice-row ${!unsure && answer === opt ? 'choice-row--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="baseline-answer"
                  value={opt}
                  checked={!unsure && answer === opt}
                  onChange={() => {
                    setUnsure(false);
                    setAnswer(opt);
                  }}
                />
                <span className="choice-body">
                  <strong>{opt}{current.unit && !opt.includes(' ') ? ` ${current.unit}` : ''}</strong>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="choice-fieldset">
            <legend>Why does this answer follow?</legend>
            {Object.entries(current.reasons).map(([rid, label]) => (
              <label
                key={rid}
                className={`choice-row ${!unsure && rationaleId === rid ? 'choice-row--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="baseline-reason"
                  value={rid}
                  checked={!unsure && rationaleId === rid}
                  onChange={() => {
                    setUnsure(false);
                    setRationaleId(rid);
                  }}
                />
                <span className="choice-body">{label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="choice-fieldset">
            <legend>How confident are you?</legend>
            <div className="btn-row">
              {([1, 2, 3] as Confidence[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`btn ${confidence === c ? 'btn-dark' : ''}`}
                  aria-pressed={confidence === c}
                  onClick={() => setConfidence(c)}
                >
                  {c === 1 ? 'Low' : c === 2 ? 'Medium' : 'High'}
                </button>
              ))}
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginLeft: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={unsure}
                  onChange={(e) => setUnsure(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>Unsure</span>
              </label>
            </div>
          </fieldset>

          <div className="row-between" style={{ marginTop: '24px' }}>
            <span className="field-hint">
              {canSubmit
                ? 'First submission is locked for baseline comparison.'
                : 'Select an answer, reason, and confidence — or mark Unsure.'}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canSubmit || busy}
              onClick={() => void handleSubmit()}
            >
              {itemIdx + 1 < items.length ? 'Save & next item' : 'Finish baseline & start lab'}
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
