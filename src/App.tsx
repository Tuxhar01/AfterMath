import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { createDemoRun } from './application/commands';
import { SettingsProvider } from './features/context/SettingsContext';
import { BaselineView } from './features/BaselineView';
import { CompareView } from './features/CompareView';
import { DelayedView } from './features/DelayedView';
import { HistoryView } from './features/HistoryView';
import { HomeView } from './features/HomeView';
import { LabsView } from './features/LabsView';
import { RepairView } from './features/RepairView';
import { ReportView } from './features/ReportView';
import { SettingsView } from './features/SettingsView';
import { StepView } from './features/StepView';
import { TransferView } from './features/TransferView';

function DemoRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    void createDemoRun().then(({ run }) => {
      navigate(`/run/${run.id}/compare?step=4&forkStep=1&alt=1`, { replace: true });
    });
  }, [navigate]);
  return null;
}

export function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </SettingsProvider>
  );
}
export default App;
