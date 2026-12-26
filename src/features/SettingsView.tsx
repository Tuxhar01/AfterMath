import { useState } from 'react';
import { eraseAllLocalData } from '@/adapters/db';
import { downloadCSV } from '@/adapters/exports';
import { Layout } from './components/Layout';
import { useSettings } from './context/SettingsContext';

const PILOT_HEADERS = [
  'participant_code',
  'form_order',
  'content_version',
  'mode',
  'pre_correct_of_4',
  'post_correct_of_4',
  'pre_applied_of_2',
  'post_applied_of_2',
  'delayed_correct_of_4',
  'high_confidence_errors_pre',
  'high_confidence_errors_post',
  'completed_unaided',
  'missing_reason',
];

export function SettingsView() {
  const { settings, updateSettings } = useSettings();
  const [confirmErase, setConfirmErase] = useState(false);
  const [erased, setErased] = useState(false);

  const handleEraseAll = async () => {
    await eraseAllLocalData();
    setConfirmErase(false);
    setErased(true);
  };

  return (
    <Layout headerMeta="Accessibility & privacy">
      <p className="eyebrow">Settings</p>
      <h1 className="display-h1">Reading, privacy &amp; local data</h1>
      <p className="prose" style={{ marginBottom: '28px' }}>
        Records are visible to other users of the same browser profile. You can switch to session-only
        mode or erase all local records and offline caches at any time.
      </p>

      {erased && (
        <div className="banner" role="status">
          <span>All local runs, attempts, drafts, and offline caches have been erased.</span>
        </div>
      )}

      <div className="artifact-box">
        <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Reading &amp; accessibility</h2>
        <div className="ledger-row">
          <div>
            <strong>Text size</strong>
            <div className="field-hint">Enlarge narrative and ledger numbers for easier reading.</div>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className={`btn ${settings.textSize === 'normal' ? 'btn-dark' : ''}`}
              aria-pressed={settings.textSize === 'normal'}
              onClick={() => void updateSettings({ textSize: 'normal' })}
            >
              Standard
            </button>
            <button
              type="button"
              className={`btn ${settings.textSize === 'large' ? 'btn-dark' : ''}`}
              aria-pressed={settings.textSize === 'large'}
              onClick={() => void updateSettings({ textSize: 'large' })}
            >
              Large
            </button>
          </div>
        </div>

        <div className="ledger-row">
          <div>
            <strong>Reduced motion</strong>
            <div className="field-hint">Show receipt lines and chart updates immediately without animation.</div>
          </div>
          <button
            type="button"
            className={`btn ${settings.reducedMotion ? 'btn-dark' : ''}`}
            aria-pressed={settings.reducedMotion}
            onClick={() => void updateSettings({ reducedMotion: !settings.reducedMotion })}
          >
            {settings.reducedMotion ? 'On' : 'Off'}
          </button>
        </div>

        <div className="ledger-row">
          <div>
            <strong>High contrast</strong>
            <div className="field-hint">Increase ink, border, and path contrast against the paper surface.</div>
          </div>
          <button
            type="button"
            className={`btn ${settings.highContrast ? 'btn-dark' : ''}`}
            aria-pressed={settings.highContrast}
            onClick={() => void updateSettings({ highContrast: !settings.highContrast })}
          >
            {settings.highContrast ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <div className="artifact-box">
        <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Storage &amp; optional explanation service</h2>
        <div className="ledger-row">
          <div>
            <strong>Storage mode</strong>
            <div className="field-hint">
              Local IndexedDB saves across reloads. Session-only keeps data in memory for this tab only.
            </div>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className={`btn ${settings.storageMode === 'local' ? 'btn-dark' : ''}`}
              aria-pressed={settings.storageMode === 'local'}
              onClick={() => void updateSettings({ storageMode: 'local' })}
            >
              Local browser
            </button>
            <button
              type="button"
              className={`btn ${settings.storageMode === 'session' ? 'btn-dark' : ''}`}
              aria-pressed={settings.storageMode === 'session'}
              onClick={() => void updateSettings({ storageMode: 'session' })}
            >
              Session-only
            </button>
          </div>
        </div>

        <div className="ledger-row">
          <div>
            <strong>Optional explanation service (/api/explain)</strong>
            <div className="field-hint">
              Off by default. Sends only concept ID and error code (never personal data or free text). All core flows work offline with authored explanations.
            </div>
          </div>
          <button
            type="button"
            className={`btn ${settings.explainOptIn ? 'btn-dark' : ''}`}
            aria-pressed={settings.explainOptIn}
            onClick={() => void updateSettings({ explainOptIn: !settings.explainOptIn })}
          >
            {settings.explainOptIn ? 'Opted in' : 'Disabled'}
          </button>
        </div>
      </div>

      <div className="artifact-box">
        <h2 className="ui-h2" style={{ marginBottom: '12px' }}>Pilot tools &amp; erasure</h2>
        <div className="ledger-row">
          <div>
            <strong>Blank pilot CSV template</strong>
            <div className="field-hint">Downloads the exact header schema from brief/pilot.csv with zero fabricated learner rows.</div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => downloadCSV('aftermath-pilot-template.csv', PILOT_HEADERS, [])}
          >
            Download CSV template
          </button>
        </div>

        <div className="ledger-row">
          <div>
            <strong>Erase all local data</strong>
            <div className="field-hint">Clears every saved run, branch, attempt, draft, setting, and offline cache.</div>
          </div>
          {confirmErase ? (
            <div className="btn-row">
              <button type="button" className="btn btn-danger" onClick={() => void handleEraseAll()}>
                Confirm erase all
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmErase(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-danger" onClick={() => setConfirmErase(true)}>
              Erase all data
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
