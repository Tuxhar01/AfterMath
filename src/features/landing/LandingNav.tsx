import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';

interface LandingNavProps {
  onStartExploring: () => void;
  resumeHref?: string | null;
  resumeLabel?: string;
}

export function LandingNav({ onStartExploring, resumeHref, resumeLabel }: LandingNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className={`lp-nav ${scrolled ? 'lp-nav--scrolled' : ''}`}>
      <div className="lp-container lp-nav-inner">
        <Link to="/" className="lp-brand" aria-label="aftermath home">
          <BrandMark size={24} tone="light" />
          <span>aftermath</span>
        </Link>

        <nav className="lp-nav-links" aria-label="Landing navigation">
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('how-it-works');
            }}
          >
            How it works
          </a>
          <a
            href="#simulations"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('simulations');
            }}
          >
            Simulations
          </a>
          <Link to="/history">Your history</Link>
        </nav>

        <div className="lp-nav-actions">
          <Link
            to="/settings"
            className="lp-icon-btn"
            aria-label="Settings"
            title="Settings"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>

          {resumeHref ? (
            <Link to={resumeHref} className="lp-btn lp-btn-outline-dark lp-btn-sm lp-desktop-cta">
              {resumeLabel ?? 'Resume'}
            </Link>
          ) : null}

          <button
            type="button"
            className="lp-btn lp-btn-dark lp-btn-sm lp-desktop-cta"
            onClick={onStartExploring}
          >
            Start exploring
          </button>

          <button
            type="button"
            className="lp-icon-btn lp-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      <div className={`lp-mobile-drawer ${menuOpen ? 'lp-mobile-drawer--open' : ''}`} aria-label="Mobile menu">
        <button type="button" onClick={() => scrollTo('how-it-works')}>How it works</button>
        <button type="button" onClick={() => scrollTo('simulations')}>Simulations</button>
        <Link to="/history" onClick={() => setMenuOpen(false)}>Your history</Link>
        <Link to="/settings" onClick={() => setMenuOpen(false)}>Settings</Link>
        {resumeHref && (
          <Link to={resumeHref} onClick={() => setMenuOpen(false)}>
            {resumeLabel ?? 'Resume saved run'}
          </Link>
        )}
        <button
          type="button"
          className="lp-btn lp-btn-dark"
          style={{ marginTop: '10px', justifyContent: 'center', borderBottom: 'none' }}
          onClick={() => {
            setMenuOpen(false);
            onStartExploring();
          }}
        >
          Start exploring
        </button>
      </div>
    </header>
  );
}
