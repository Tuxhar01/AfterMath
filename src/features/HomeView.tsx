import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRun, listAllRuns } from '@/application/commands';
import { LAB_PACKAGES } from '@/content';
import type { LabId, RunRecord } from '@/domain/types';
import { useSettings } from './context/SettingsContext';
import { LandingFooter } from './landing/LandingFooter';
import { LandingHero } from './landing/LandingHero';
import { LandingNav } from './landing/LandingNav';
import { ReasoningDemo } from './landing/ReasoningDemo';
import { ScenarioExplorer } from './landing/ScenarioExplorer';
import { ScrollStory } from './landing/ScrollStory';
import '../styles/landing.css';

export function HomeView() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [latestRun, setLatestRun] = useState<RunRecord | null>(null);
  const [busyId, setBusyId] = useState<LabId | null>(null);

  useEffect(() => {
    void listAllRuns().then((runs) => {
      const active = runs.find((r) => !r.completedAt) ?? runs[0] ?? null;
      setLatestRun(active);
    });
  }, []);

  const launchLab = async (labId: LabId) => {
    setBusyId(labId);
    try {
      const { run } = await createRun({
        lab: labId,
        mode: 'guest',
        storageMode: settings.storageMode,
      });
      navigate(`/run/${run.id}/baseline`);
    } finally {
      setBusyId(null);
    }
  };

  const resumeHref = latestRun
    ? latestRun.phase === 'baseline'
      ? `/run/${latestRun.id}/baseline`
      : latestRun.phase === 'report'
        ? `/run/${latestRun.id}/report`
        : latestRun.phase === 'transfer'
          ? `/run/${latestRun.id}/transfer`
          : `/run/${latestRun.id}/step/${latestRun.currentStep}`
    : null;

  const resumeTitle = latestRun
    ? `${LAB_PACKAGES[latestRun.lab].title} · ${
        LAB_PACKAGES[latestRun.lab].stepUnit === 'month'
          ? `Month ${latestRun.currentStep} of ${LAB_PACKAGES[latestRun.lab].horizon}`
          : `Step ${latestRun.currentStep} of ${LAB_PACKAGES[latestRun.lab].horizon}`
      }`
    : undefined;

  return (
    <div className="lp-root">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <LandingNav
        onStartExploring={() => void launchLab('salary')}
        resumeHref={resumeHref}
        resumeLabel="Resume"
      />

      <main id="main-content" tabIndex={-1}>
        <LandingHero
          onStartSalary={() => void launchLab('salary')}
          busy={busyId === 'salary'}
          resumeHref={resumeHref}
          resumeTitle={resumeTitle}
        />

        <ScrollStory />

        <ScenarioExplorer onLaunch={(id) => void launchLab(id)} busyId={busyId} />

        <ReasoningDemo />
      </main>

      <LandingFooter
        onStart={() => void launchLab('salary')}
        busy={busyId === 'salary'}
      />
    </div>
  );
}
