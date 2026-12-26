import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { loadRunBundle, recordAssessmentAttempt } from '@/application/commands';
import { getItemsForForm, getLabPackage } from '@/content';
import type { Confidence, RunRecord } from '@/domain/types';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function DelayedView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [run, setRun] = useState<RunRecord | null>(null);
  const [itemIdx, setItemIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [rationaleId, setRationaleId] = useState('');
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [unsure, setUnsure] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    void loadRunBundle(id).then((bundle) => {
      if (bundle) setRun(bundle.run);
    });
  }, [id]);

  if (!run) {
    return (
      <Layout>
        <p className="prose">Loading delayed retention check…</p>
        <Link to="/history" className="btn btn-ghost" style={{ marginTop: '12px' }}>History</Link>
      </Layout>
    );
  }

  const pkg = getLabPackage(run.lab);
  const items = getItemsForForm(run.lab, 'C', true);
  const current = items[itemIdx];
  const canSubmit = unsure || (answer !== '' && rationaleId !== '' && confidence !== null);

  const handleSubmit = async () => {
    if (!current || !canSubmit) return;
    setBusy(true);
    try {
      await recordAssessmentAttempt({
        runId: run.id,
        item: current,
        stage: 'delayed',
        answer: unsure ? null : answer,
        rationaleId: unsure ? null : rationaleId,
        confidence,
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
        navigate(`/run/${run.id}/report`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout headerMeta={`Delayed check · Form C · ${itemIdx + 1} of ${items.length}`}>
      <p className="eyebrow">Delayed retention check · Form C · {itemIdx + 1} of {items.length}</p>
      <h1 className="display-h1" style={{ fontSize: 'clamp(30px, 3.6vw, 44px)' }}>
        Does the principle hold up later?
      </h1>
      <p className="prose" style={{ marginBottom: '24px' }}>
        Recommended 48–72 hours after completing the lab. First attempts are locked and reported
        separately from your initial transfer check.
      </p>

      {current && (
        <div key={current.id} className="artifact-box" style={{ maxWidth: '760px' }}>
          <p style={{ fontSize: '18px', lineHeight: '28px', margin: '0 0 20px', color: 'var(--ink)' }}>
            {current.prompt}
          </p>

          <fieldset className="choice-fieldset">
            <legend>Select an answer {current.unit ? `(${current.unit})` : ''}</legend>
            {current.options.map((opt) => (
              <label
                key={opt}
                className={`choice-row ${!unsure && answer === opt ? 'choice-row--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="delayed-answer"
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
            <legend>Select your reasoning</legend>
            {Object.entries(current.reasons).map(([rid, label]) => (
              <label
                key={rid}
                className={`choice-row ${!unsure && rationaleId === rid ? 'choice-row--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="delayed-reason"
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
            <legend>Confidence</legend>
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
            <span className="field-hint">{pkg.title} · Form C</span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canSubmit || busy}
              onClick={() => void handleSubmit()}
            >
              {itemIdx + 1 < items.length ? 'Save & next' : 'Finish delayed check'}
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
