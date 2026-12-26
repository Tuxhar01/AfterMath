import { Link, NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { BrandMark } from './BrandMark';
import { useSettings } from '../context/SettingsContext';
import { memoryStore } from '@/adapters/db';

interface LayoutProps {
  children: ReactNode;
  headerMeta?: string;
}

export function Layout({ children, headerMeta }: LayoutProps) {
  const { online, settings } = useSettings();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="ws-header">
        <div className="ws-header-inner">
          <div className="ws-header-left">
            <Link to="/" className="ws-brand" aria-label="aftermath home">
              <BrandMark size={22} tone="dark" />
              <span>aftermath</span>
            </Link>
            {headerMeta && <span className="ws-breadcrumb">{headerMeta}</span>}
          </div>

          <nav className="ws-nav" aria-label="Primary">
            <NavLink to="/labs">Labs</NavLink>
            <NavLink to="/history">History</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" className="ws-main" tabIndex={-1}>
        {!online && (
          <div className="banner banner--warn" role="status">
            <span>Offline mode active — all core labs and saved progress work locally without a network.</span>
          </div>
        )}
        {memoryStore.saveError && (
          <div className="banner banner--warn" role="alert">
            <span>{memoryStore.saveError} Export your run from History or Settings to keep a copy.</span>
          </div>
        )}
        {settings.storageMode === 'session' && (
          <div className="banner" role="status">
            <span>Session-only mode — records stay in memory and clear when you close this tab.</span>
          </div>
        )}
        {children}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>Aftermath · Decision laboratory · ConstructEd 2026</span>
          <span>Illustrative fictional scenarios · Local-first &amp; offline ready</span>
        </div>
      </footer>
    </div>
  );
}
