import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildExportBundle, deleteRun, listAllRuns } from '@/application/commands';
import { downloadJSON } from '@/adapters/exports';
import { LAB_PACKAGES } from '@/content';
import { LEVEL_DEFS, normalizeRunLevel } from '@/domain/levels';
import type { RunRecord } from '@/domain/types';
import { Layout } from './components/Layout';

export function HistoryView() {
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      setRuns(await listAllRuns());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const handleExport = async (runId: string) => {
    const bundle = await buildExportBundle(runId);
    if (bundle) {
      downloadJSON(`aftermath-${bundle.run.lab}-${bundle.run.id.slice(0, 12)}.json`, bundle);
    }
  };

  const handleDelete = async (runId: string) => {
    await deleteRun(runId);
    setConfirmDeleteId(null);
    await refresh();
  };

  return (
    <Layout headerMeta="Local history">
      <div className="row-between" style={{ marginBottom: '24px' }}>
        <div>
          <p className="eyebrow">History</p>
          <h1 className="display-h1" style={{ marginBottom: '6px' }}>Saved runs</h1>
          <p className="prose">
            Runs stored in this browser profile. Export privately as JSON or delete individual runs anytime.
          </p>
        </div>
        <Link to="/labs" className="btn btn-primary">
          Start a new lab
        </Link>
      </div>

      {loading ? (
        <p className="prose">Loading local history…</p>
      ) : runs.length === 0 ? (
        <div className="artifact-box" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <p className="section-h2">Your first decision will appear here.</p>
          <p className="prose" style={{ margin: '8px auto 20px' }}>
            Start any lab as a guest to track your predictions, forks, and evidence report.
          </p>
          <Link to="/labs" className="btn btn-primary">
            Explore five labs
          </Link>
        </div>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Lab</th>
                <th>Mode</th>
                <th>Progress</th>
                <th>Updated</th>
                <th className="num-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => {
                const pkg = LAB_PACKAGES[r.lab];
                const resumeHref =
                  r.phase === 'baseline'
                    ? `/run/${r.id}/baseline`
                    : r.phase === 'report'
                      ? `/run/${r.id}/report`
                      : r.phase === 'transfer'
                        ? `/run/${r.id}/transfer`
                        : `/run/${r.id}/step/${r.currentStep}`;
                return (
                  <tr key={r.id}>
                    <td>
                      <strong>{pkg.title}</strong>
                      <div className="field-hint">
                        {LEVEL_DEFS[normalizeRunLevel(r.level)].label} · Form {r.form} · v{r.contentVersion}
                      </div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{r.mode}</td>
                    <td>
                      {r.phase === 'report'
                        ? 'Completed'
                        : `${pkg.stepUnit === 'month' ? 'Month' : 'Step'} ${r.currentStep} of ${pkg.horizon}`}
                    </td>
                    <td className="num">{new Date(r.updatedAt).toLocaleDateString('en-IN')}</td>
                    <td className="num-col">
                      <div className="btn-row" style={{ justifyContent: 'flex-end', gap: '6px' }}>
                        <Link to={resumeHref} className="btn btn-ghost" style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px' }}>
                          {r.phase === 'report' ? 'Report' : 'Resume'}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px' }}
                          onClick={() => void handleExport(r.id)}
                        >
                          Export JSON
                        </button>
                        {confirmDeleteId === r.id ? (
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px' }}
                            onClick={() => void handleDelete(r.id)}
                          >
                            Confirm delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ minHeight: '36px', padding: '6px 12px', fontSize: '13px' }}
                            onClick={() => setConfirmDeleteId(r.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
