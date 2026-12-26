import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { downloadJSON } from '@/adapters/exports';
import { buildExportBundle, createRun, deleteRun, loadRunBundle } from '@/application/commands';
import { selectEvidenceReport } from '@/application/selectors';
import { getLabPackage } from '@/content';
import { LEVEL_DEFS, normalizeRunLevel } from '@/domain/levels';
import type { AttemptRecord, RunRecord } from '@/domain/types';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

export function ReportView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [run, setRun] = useState<RunRecord | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id) return;
    void loadRunBundle(id).then((bundle) => {
      if (!bundle) return;
      setRun(bundle.run);
      setAttempts(bundle.attempts);
    });
  }, [id]);

  if (!run) {
    return (
      <Layout>
        <p className="prose">Loading evidence report…</p>
        <Link to="/history" className="btn btn-ghost" style={{ marginTop: '12px' }}>History</Link>
      </Layout>
    );
  }

  const pkg = getLabPackage(run.lab);
  const report = selectEvidenceReport(run, attempts);

  const handleExport = async () => {
    const bundle = await buildExportBundle(run.id);
    if (bundle) {
      downloadJSON(`aftermath-report-${run.lab}-${run.id.slice(0, 10)}.json`, bundle);
    }
  };

  const handleRestart = async () => {
    const next = await createRun({ lab: run.lab, mode: 'guest', storageMode: settings.storageMode });
    navigate(`/run/${next.run.id}/baseline`);
  };

  const handleDelete = async () => {
    await deleteRun(run.id);
    navigate('/history');
  };

  return (
    <Layout headerMeta={`${pkg.title} · Evidence report`}>
      <div className="row-between" style={{ marginBottom: '20px' }}>
        <div>
          <p className="eyebrow">
            Evidence report · {pkg.title} · {LEVEL_DEFS[normalizeRunLevel(run.level)].label} · Form order {run.form}
          </p>
          <h1 className="display-h1" style={{ marginBottom: '8px' }}>What you demonstrated</h1>
        </div>
        <div className="btn-row no-print">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>Print</button>
          <button type="button" className="btn btn-ghost" onClick={() => void handleExport()}>Export JSON</button>
          <button type="button" className="btn btn-primary" onClick={() => void handleRestart()}>Start new run</button>
        </div>
      </div>

      {/* Executive KPI summary strip */}
      <div className="kpi-strip">
        <div className="kpi-tile kpi-tile--highlight">
          <span className="kpi-label">Paired before / after gain</span>
          <strong className="kpi-value">
            {report.pairedGainPoints !== null
              ? `${report.pairedGainPoints > 0 ? '+' : ''}${report.pairedGainPoints} percentage points`
              : report.baselineSkipped
                ? 'Withheld (baseline skipped)'
                : 'Withheld (incomplete pair)'}
          </strong>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">High-confidence errors</span>
          <strong className="kpi-value">{report.highConfidenceErrors}</strong>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Items marked unsure</span>
          <strong className="kpi-value">{report.unsureCount}</strong>
        </div>
        <div className="kpi-tile">
          <span className="kpi-label">Delayed check (Form C)</span>
          <strong className="kpi-value">
            {report.delayedAttempts.length > 0
              ? `${report.delayedAttempts.reduce((s, a) => s + a.score, 0)} / ${report.delayedAttempts.length}`
              : 'Not taken yet'}
          </strong>
        </div>
      </div>
      <div className="artifact-box" style={{ background: 'var(--panel)' }}>
        <div className="ledger-row ledger-row--strong" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
          <span>Recommended next practice</span>
          <span>{report.nextPractice}</span>
        </div>
      </div>

      <h2 className="section-h2" style={{ marginTop: '32px' }}>Before &amp; after concept ledger</h2>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Concept</th>
              <th>Starting check (Form {report.baselineForm})</th>
              <th>New context (Form {report.transferForm})</th>
              <th>Evidence status</th>
              <th>Diagnostic note</th>
            </tr>
          </thead>
          <tbody>
            {report.transferSummaries.map((ts, i) => {
              const bs = report.baselineSummaries[i];
              return (
                <tr key={ts.concept}>
                  <td><strong>{ts.conceptLabel}</strong></td>
                  <td className="num">
                    {report.baselineSkipped ? 'Skipped' : `${bs?.correctCount ?? 0} / ${bs?.totalItems ?? ts.totalItems}`}
                  </td>
                  <td className="num">{ts.correctCount} / {ts.totalItems}</td>
                  <td>{ts.status}</td>
                  <td style={{ color: 'var(--muted)' }}>{ts.diagnosis}</td>
                </tr>
              );
            })}
            {(report.appliedBaseline || report.appliedTransfer) && (
              <tr>
                <td><strong>Applied constraint challenge</strong></td>
                <td className="num">
                  {report.appliedBaseline
                    ? report.appliedBaseline.score === 1
                      ? 'Correct (both)'
                      : report.appliedBaseline.correctAnswer
                        ? 'Value only'
                        : report.appliedBaseline.unsure
                          ? 'Unsure'
                          : 'Incorrect'
                    : '—'}
                </td>
                <td className="num">
                  {report.appliedTransfer
                    ? report.appliedTransfer.score === 1
                      ? 'Correct (both)'
                      : report.appliedTransfer.correctAnswer
                        ? 'Value only'
                        : report.appliedTransfer.unsure
                          ? 'Unsure'
                          : 'Incorrect'
                    : '—'}
                </td>
                <td>Reported separately</td>
                <td style={{ color: 'var(--muted)' }}>
                  Constraint-based reasoning on an unfamiliar scenario.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section style={{ marginTop: '32px' }} aria-labelledby="reasoning-trail-heading">
        <h2 id="reasoning-trail-heading" className="section-h2">Evidence-based reasoning trail</h2>
        {report.reasoningTrails.map((trail) => (
          <div className="artifact-box" key={trail.concept}>
            <div className="row-between" style={{ marginBottom: '6px' }}>
              <strong>{trail.conceptLabel}</strong>
              <span className="mark-action">
                {trail.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="prose" style={{ fontSize: '15px', marginBottom: '10px' }}>{trail.summary}</p>
            {trail.failedTransferAfterAssistedRetry && (
              <div className="banner banner--warn" role="status" style={{ marginBottom: '10px' }}>
                <span>
                  Assisted retry succeeded, but independent transfer was not yet demonstrated.
                  Try the controlled experiment below before retesting.
                </span>
              </div>
            )}
            {trail.hypotheses.length > 0 && (
              <ul style={{ paddingLeft: '18px', margin: '0 0 10px', fontSize: '14px', color: 'var(--muted)' }}>
                {trail.hypotheses.map((h) => (
                  <li key={h.code}>
                    <strong>{h.status === 'confirmed' ? 'Corroborated' : 'Possible'}:</strong>{' '}
                    {h.label} ({h.supportingAttempts} attempt{h.supportingAttempts === 1 ? '' : 's'})
                  </li>
                ))}
              </ul>
            )}
            {trail.recommendedExperiment && (
              <div style={{ borderTop: '1px solid var(--rule-soft)', paddingTop: '10px', marginTop: '6px' }}>
                <p className="field-hint" style={{ marginBottom: '8px' }}>
                  <strong>Recommended controlled experiment:</strong> {trail.recommendedExperiment.variableToChange}.{' '}
                  {trail.recommendedExperiment.predictionPrompt}
                </p>
                <div className="btn-row">
                  <Link
                    to={`/run/${run.id}/compare?step=${Math.max(trail.recommendedExperiment.forkStep, pkg.horizon)}&forkStep=${trail.recommendedExperiment.forkStep}&concept=${trail.concept}`}
                    className="btn btn-ghost"
                    style={{ minHeight: '38px', padding: '6px 12px', fontSize: '13px' }}
                  >
                    Run controlled experiment
                  </Link>
                  <Link
                    to={`/run/${run.id}/repair/${trail.concept}`}
                    className="btn btn-ghost"
                    style={{ minHeight: '38px', padding: '6px 12px', fontSize: '13px' }}
                  >
                    Practice repair
                  </Link>
                </div>
              </div>
            )}
          </div>
        ))}
      </section>

      {attempts.some((a) => a.stage === 'transfer') && (
        <section style={{ marginTop: '32px' }} aria-labelledby="feedback-heading">
          <h2 id="feedback-heading" className="section-h2">Transfer item review &amp; worked explanations</h2>
          {attempts
            .filter((a) => a.stage === 'transfer' && !a.assisted)
            .map((a) => {
              const item = pkg.items.find((it) => it.id === a.itemId);
              if (!item) return null;
              return (
                <div className="artifact-box" key={a.id}>
                  <div className="row-between" style={{ marginBottom: '6px' }}>
                    <span className="eyebrow">{item.isApplied ? 'Applied challenge' : item.conceptLabel}</span>
                    <span className="mark-action">
                      {a.unsure ? 'Unsure' : a.score === 1 ? 'Matched (answer + reason)' : a.correctAnswer ? 'Check reasoning' : 'Review'}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 10px', fontWeight: 600 }}>{item.prompt}</p>
                  <div className="ledger-row">
                    <span>Your answer</span>
                    <strong className="num">{a.unsure ? 'Marked unsure' : a.answer ?? '—'}</strong>
                  </div>
                  <div className="ledger-row">
                    <span>Reference answer</span>
                    <strong className="num tone-a">{item.key}{item.unit && !item.key.includes(' ') ? ` ${item.unit}` : ''}</strong>
                  </div>
                  <p className="field-hint" style={{ marginTop: '8px' }}>
                    <strong>Worked explanation:</strong> {item.worked}
                  </p>
                </div>
              );
            })}
        </section>
      )}

      <div className="btn-row no-print" style={{ marginTop: '28px' }}>
        <Link to={`/run/${run.id}/delayed`} className="btn btn-primary">
          {report.delayedAttempts.length > 0 ? 'Retake delayed Form C' : 'Take delayed Form C check'}
        </Link>
        <Link to={`/run/${run.id}/repair/${pkg.concepts[0]?.id ?? 'equal_horizon_total'}`} className="btn">
          Open interactive repair
        </Link>
        <Link to={`/run/${run.id}/compare?step=${pkg.horizon}`} className="btn btn-dark">
          Compare paths
        </Link>
        <Link to="/labs" className="btn btn-ghost">Try another lab</Link>
        {confirmDelete ? (
          <button type="button" className="btn btn-danger" onClick={() => void handleDelete()}>
            Confirm delete run
          </button>
        ) : (
          <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            Delete this run
          </button>
        )}
      </div>

      <p className="field-hint" style={{ marginTop: '20px' }}>
        Scores count first tries without hints (both answer and reasoning matched).
        No permanent mastery labels are assigned.
      </p>
    </Layout>
  );
}
