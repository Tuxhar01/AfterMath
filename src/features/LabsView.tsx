import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createDemoRun, createRun, listAllRuns } from '@/application/commands';
import { LAB_PACKAGES } from '@/content';
import { LAB_LEVEL_MATRIX, LEVEL_DEFS, recommendLevelForLab } from '@/domain/levels';
import type { LabId, LearningLevel, RunMode, RunRecord } from '@/domain/types';
import { LabDiagram } from './components/LabDiagrams';
import { Layout } from './components/Layout';
import { LevelSelectorStrip } from './components/LevelBadge';
import { useSettings } from './context/SettingsContext';

const SECONDARY_LABS: readonly LabId[] = ['water', 'news', 'business', 'energy'];

export function LabsView() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { settings } = useSettings();
  const [mode, setMode] = useState<RunMode>('guest');
  const [selectedLevel, setSelectedLevel] = useState<LearningLevel>('explorer');
  const [busyId, setBusyId] = useState<LabId | null>(null);
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const highlighted = params.get('start');

  useEffect(() => {
    void listAllRuns().then(setRuns);
  }, []);

  const latestByLab = (lab: LabId) =>
    runs.find((r) => r.lab === lab && !r.completedAt) ?? null;

  const launch = async (lab: LabId) => {
    setBusyId(lab);
    try {
      const { run } = await createRun({
        lab,
        mode,
        level: selectedLevel,
        storageMode: settings.storageMode,
      });
      navigate(`/run/${run.id}/baseline`);
    } finally {
      setBusyId(null);
    }
  };

  const launchDemo = async () => {
    const { run } = await createDemoRun();
    navigate(`/run/${run.id}/compare?step=4&forkStep=1&alt=1`);
  };

  const salaryPkg = LAB_PACKAGES.salary;
  const activeSalary = latestByLab('salary');

  return (
    <Layout headerMeta="Scenario library">
      <div className="row-between" style={{ marginBottom: '12px' }}>
        <div>
          <p className="eyebrow">Interactive simulations · 5 scenarios</p>
          <h1 className="display-h1" style={{ margin: '6px 0 8px' }}>Choose a decision lab</h1>
          <p className="prose">
            Every lab pairs prediction, causal replay, interactive repair, and an independent transfer check.
          </p>
        </div>

        <div className="btn-row" role="group" aria-label="Choose session mode">
          <button
            type="button"
            className={`btn ${mode === 'guest' ? 'btn-dark' : 'btn-ghost'}`}
            onClick={() => setMode('guest')}
            aria-pressed={mode === 'guest'}
          >
            Guest learner
          </button>
          <button
            type="button"
            className={`btn ${mode === 'facilitator' ? 'btn-dark' : 'btn-ghost'}`}
            onClick={() => setMode('facilitator')}
            aria-pressed={mode === 'facilitator'}
          >
            Facilitator view
          </button>
        </div>
      </div>

      {/* Four-Level Learning Progression Selector */}
      <LevelSelectorStrip
        selected={selectedLevel}
        recommended={recommendLevelForLab('salary', runs, []).recommended}
        onSelect={setSelectedLevel}
      />

      {/* Featured Flagship Lab: First Salary */}
      <article className="labs-featured">
        <div>
          <p className="labs-featured-kicker">
            Flagship simulation · 12 months · {LEVEL_DEFS[selectedLevel].label} · v{salaryPkg.version}
          </p>
          <h2 className="labs-featured-title">{salaryPkg.title}</h2>
          <p className="labs-featured-copy">{salaryPkg.subtitle}</p>
          <p style={{ fontSize: '13px', color: '#bdd0c9', margin: '0 0 20px' }}>
            {LEVEL_DEFS[selectedLevel].label} focus:{' '}
            <strong style={{ color: '#f8f8f3' }}>{LAB_LEVEL_MATRIX.salary[selectedLevel].focus}</strong>
            {' · '}
            {LAB_LEVEL_MATRIX.salary[selectedLevel].complexityNote}
            {activeSalary ? ` · Saved progress: Month ${activeSalary.currentStep} of 12` : ''}
          </p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void launch('salary')}
              disabled={busyId !== null}
            >
              {busyId === 'salary' ? 'Starting…' : mode === 'facilitator' ? 'Present lab' : 'Start lab'}
            </button>
            {activeSalary && (
              <Link
                to={`/run/${activeSalary.id}/step/${activeSalary.currentStep}`}
                className="btn"
                style={{ borderColor: 'rgba(248,248,243,0.35)', color: '#f8f8f3' }}
              >
                Resume M{activeSalary.currentStep}
              </Link>
            )}
            <button
              type="button"
              className="btn"
              style={{ borderColor: 'rgba(248,248,243,0.35)', color: '#f8f8f3' }}
              onClick={() => void launchDemo()}
            >
              Guided case
            </button>
          </div>
        </div>

        <div aria-hidden="true">
          <svg viewBox="0 0 360 165" style={{ width: '100%', display: 'block' }}>
            <rect x="0" y="112" width="360" height="44" rx="4" fill="rgba(199,104,53,0.16)" />
            <line x1="0" y1="112" x2="360" y2="112" stroke="rgba(248,248,243,0.28)" strokeDasharray="4 4" />
            <path d="M16 74 L92 52 L176 42 L254 84 L344 36" fill="none" stroke="#4ed4b5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 74 L92 128 L176 96 L254 138 L344 22" fill="none" stroke="#f29d6d" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="16" cy="74" r="6" fill="#c4f56a" stroke="#092b25" strokeWidth="2" />
          </svg>
        </div>
      </article>

      {/* Four Additional Complete Simulations */}
      <div className="labs-grid">
        {SECONDARY_LABS.map((id, idx) => {
          const pkg = LAB_PACKAGES[id];
          const active = latestByLab(id);
          const isHi = highlighted === id;
          return (
            <article
              key={id}
              className="lab-card"
              style={{ borderColor: isHi ? 'var(--pine)' : undefined }}
            >
              <div>
                <div className="lab-card-top">
                  <LabDiagram labId={id} />
                  <span className="lab-progress-pill">
                    {active ? `In progress · ${active.currentStep}/${pkg.horizon}` : `${pkg.horizon} ${pkg.stepUnit}s`}
                  </span>
                </div>
                <p className="eyebrow" style={{ marginTop: '14px' }}>0{idx + 2} · v{pkg.version}</p>
                <h2 className="section-h2" style={{ margin: '4px 0 6px' }}>{pkg.title}</h2>
                <p className="prose" style={{ fontSize: '15px' }}>{pkg.subtitle}</p>
                <p className="field-hint" style={{ marginTop: '10px' }}>
                  <strong>{LEVEL_DEFS[selectedLevel].label}:</strong> {LAB_LEVEL_MATRIX[id][selectedLevel].focus}
                </p>
              </div>

              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void launch(id)}
                  disabled={busyId !== null}
                >
                  {busyId === id ? 'Starting…' : mode === 'facilitator' ? 'Present lab' : 'Start lab'}
                </button>
                {active && (
                  <Link to={`/run/${active.id}/step/${active.currentStep}`} className="btn btn-ghost">
                    Resume
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Layout>
  );
}
