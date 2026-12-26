import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { createDemoRun } from './application/commands';
import { SettingsProvider } from './features/context/SettingsContext';
import { HomeView } from './features/HomeView';

const BaselineView = lazy(() => import('./features/BaselineView').then((m) => ({ default: m.BaselineView })));
const CompareView = lazy(() => import('./features/CompareView').then((m) => ({ default: m.CompareView })));
const DelayedView = lazy(() => import('./features/DelayedView').then((m) => ({ default: m.DelayedView })));
const HistoryView = lazy(() => import('./features/HistoryView').then((m) => ({ default: m.HistoryView })));
const LabsView = lazy(() => import('./features/LabsView').then((m) => ({ default: m.LabsView })));
const RepairView = lazy(() => import('./features/RepairView').then((m) => ({ default: m.RepairView })));
const ReportView = lazy(() => import('./features/ReportView').then((m) => ({ default: m.ReportView })));
const SettingsView = lazy(() => import('./features/SettingsView').then((m) => ({ default: m.SettingsView })));
const StepView = lazy(() => import('./features/StepView').then((m) => ({ default: m.StepView })));
const TransferView = lazy(() => import('./features/TransferView').then((m) => ({ default: m.TransferView })));

function DemoRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    void createDemoRun().then(({ run }) => {
      navigate(`/run/${run.id}/compare?step=4&forkStep=1&alt=1`, { replace: true });
    });
  }, [navigate]);
  return null;
}

function RouteFallback() {
  return (
    <div style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', background: '#f8f8f3', color: '#092b25', fontFamily: 'Manrope, sans-serif' }}>
      Loading…
    </div>
  );
}

export function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/labs" element={<LabsView />} />
            <Route path="/history" element={<HistoryView />} />
            <Route path="/settings" element={<SettingsView />} />
            <Route path="/demo" element={<DemoRedirect />} />
            <Route path="/run/:id/baseline" element={<BaselineView />} />
            <Route path="/run/:id/step/:n" element={<StepView />} />
            <Route path="/run/:id/compare" element={<CompareView />} />
            <Route path="/run/:id/repair/:concept" element={<RepairView />} />
            <Route path="/run/:id/transfer" element={<TransferView />} />
            <Route path="/run/:id/delayed" element={<DelayedView />} />
            <Route path="/run/:id/report" element={<ReportView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SettingsProvider>
  );
}
export default App;
