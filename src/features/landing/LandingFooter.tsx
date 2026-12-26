import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';

interface LandingFooterProps {
  onStart: () => void;
  busy: boolean;
}

export function LandingFooter({ onStart, busy }: LandingFooterProps) {
  return (
    <footer className="lp-final">
      <div className="lp-container">
        <svg viewBox="0 0 240 48" width="220" height="44" style={{ margin: '0 auto', display: 'block' }} aria-hidden="true">
          <path d="M10 24 H96 C120 24 134 10 230 10" fill="none" stroke="#4ed4b5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M96 24 C120 24 134 38 230 38" fill="none" stroke="#f29d6d" strokeWidth="2.5" strokeDasharray="6 4" strokeLinecap="round" />
          <circle cx="96" cy="24" r="5" fill="#c4f56a" />
        </svg>

        <h2 className="lp-final-title">Your next decision is yours to explore.</h2>

        <button
          type="button"
          className="lp-btn lp-btn-lime"
          onClick={onStart}
          disabled={busy}
        >
          {busy ? 'Starting…' : 'Start your first simulation'}
        </button>

        <div className="lp-assurances">
          <span>No account required</span>
          <span>Fictional scenarios</span>
          <span>Progress saved locally</span>
          <span>Offline support after initial load</span>
        </div>

        <div className="lp-footer-bar">
          <Link to="/" className="lp-brand" style={{ fontSize: '17px' }}>
            <BrandMark size={20} />
            <span>aftermath</span>
          </Link>

          <nav className="lp-footer-links" aria-label="Footer navigation">
            <Link to="/labs">Simulations</Link>
            <Link to="/history">Your history</Link>
            <Link to="/settings">Settings</Link>
            <Link to="/demo">Guided case</Link>
          </nav>

          <span>ConstructEd 2026</span>
        </div>
      </div>
    </footer>
  );
}
