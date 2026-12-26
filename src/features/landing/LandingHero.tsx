import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { MONTHS_LONG, MONTHS_SHORT, formatINR } from '@/domain/format';
import { SALARY_BASELINE_PATH, SALARY_OPENING_PAISE, compareSalaryPaths } from '@/domain/salary';
import { RAW_ILLUSTRATIONS, prefersReducedMotionNow, prepareSvgMarkup } from './svgInline';

interface LandingHeroProps {
  onStartSalary: () => void;
  busy: boolean;
  resumeHref?: string | null;
  resumeTitle?: string;
}

const MONTH_NOTES: Record<number, string> = {
  0: 'Opening balance ₹12,000 before your first salary arrives.',
  1: 'January decision: 12 monthly instalments vs paying ₹21,000 upfront.',
  2: 'February: Salary, essentials, and commute pass deducted.',
  3: 'March: Same choice on both paths; 9 instalments remain.',
  4: 'Unexpected ₹18,000 care bill hits. Upfront falls ₹4,200 short.',
  5: 'May: Monthly surplus begins rebuilding both balances.',
  6: 'June: Both recover above zero; instalments still owe ₹12,000.',
  7: 'July: Living expenses rise for the second half of the year.',
  8: 'August: Weekend work adds +₹3,200 net across both paths.',
  9: 'September: Training course skipped on both paths to isolate January.',
  10: 'October: Early travel ticket (−₹1,800). Upfront closes the gap.',
  11: 'November: Appliance repair (−₹2,500). One instalment left.',
  12: 'All instalments settle to ₹0. Paying upfront finishes ₹3,000 ahead.',
};

const HERO_SVG_MARKUP = prepareSvgMarkup(RAW_ILLUSTRATIONS.hero, 'am-hero');
const HERO_MOBILE_PHONE_MARKUP = prepareSvgMarkup(RAW_ILLUSTRATIONS.hero, 'am-hero-mob').replace(
  /viewBox="0 0 1500 396"/,
  'viewBox="20 75 385 305"'
);

function formatHeroOutcome(paise: number): string {
  const abs = Math.abs(Math.round(paise / 100));
  const num = abs.toLocaleString('en-IN');
  return paise < 0 ? `₹${num} short` : `₹${num} left`;
}

export function LandingHero({ resumeHref, resumeTitle }: LandingHeroProps) {
  const [month, setMonth] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [rewinding, setRewinding] = useState(false);
  const [guess, setGuess] = useState<'a' | 'b' | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const timerRef = useRef<number | null>(null);

  const cmp = useMemo(() => {
    const pathB = [1, ...SALARY_BASELINE_PATH.slice(1)];
    return compareSalaryPaths(SALARY_BASELINE_PATH, pathB, 12);
  }, []);

  const activeA = month === 0 ? SALARY_OPENING_PAISE : cmp.aRows[month - 1]!.close;
  const activeB = month === 0 ? SALARY_OPENING_PAISE : cmp.bRows[month - 1]!.close;
  const delta = activeB - activeA;
  const remA = month === 0 ? 0 : cmp.aRows[month - 1]!.remaining;

  // Sync SVG dynamic text with live engine values
  useEffect(() => {
    const root = svgWrapRef.current;
    if (!root) return;
    const textA = root.querySelector<SVGTextElement>('[data-am-id="hero-amount-a"]');
    const textB = root.querySelector<SVGTextElement>('[data-am-id="hero-amount-b"]');
    if (textA) textA.textContent = formatHeroOutcome(activeA);
    if (textB) textB.textContent = formatHeroOutcome(activeB);
  }, [activeA, activeB]);

  // Scoped 2.4s GSAP choreography — headline/CTA visible from frame 1 (no blank 300ms frame)
  useEffect(() => {
    const root = svgWrapRef.current;
    const section = sectionRef.current;
    if (!root || !section) return;
    const svg = root.querySelector('svg');
    if (!svg) return;

    if (prefersReducedMotionNow()) return;

    const ctx = gsap.context(() => {
      const receipt = svg.querySelector<SVGGElement>('[data-am-id="hero-receipt"]');
      const phone = svg.querySelector<SVGGElement>('[data-am-id="hero-phone"]');
      const inst = svg.querySelector<SVGGElement>('[data-am-id="hero-instalments"]');
      const upfr = svg.querySelector<SVGGElement>('[data-am-id="hero-upfront"]');
      const bill = svg.querySelector<SVGGElement>('[data-am-id="hero-bill"]');
      const amtA = svg.querySelector<SVGTextElement>('[data-am-id="hero-amount-a"]');
      const amtB = svg.querySelector<SVGTextElement>('[data-am-id="hero-amount-b"]');
      const stem = Array.from(svg.querySelectorAll('path')).find(
        (p) => p.getAttribute('d') === 'M352 276H438'
      );

      const svgNs = 'http://www.w3.org/2000/svg';
      let defs = svg.querySelector('defs');
      if (!defs) {
        defs = document.createElementNS(svgNs, 'defs');
        svg.insertBefore(defs, svg.firstChild);
      }
      defs.querySelector('#am-hero-reveal-clip')?.remove();

      const clipPath = document.createElementNS(svgNs, 'clipPath');
      clipPath.setAttribute('id', 'am-hero-reveal-clip');
      const clipRect = document.createElementNS(svgNs, 'rect');
      clipRect.setAttribute('x', '430');
      clipRect.setAttribute('y', '0');
      clipRect.setAttribute('width', '0');
      clipRect.setAttribute('height', '400');
      clipPath.appendChild(clipRect);
      defs.appendChild(clipPath);

      if (inst) inst.setAttribute('clip-path', 'url(#am-hero-reveal-clip)');
      if (upfr) upfr.setAttribute('clip-path', 'url(#am-hero-reveal-clip)');

      const phoneOriginal = phone?.getAttribute('transform') ?? '';
      const phoneState = { y: -18, o: 0.25 };

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          inst?.removeAttribute('clip-path');
          upfr?.removeAttribute('clip-path');
        },
      });
      tlRef.current = tl;

      // 0–0.25s: Headline readable immediately with crisp micro-rise
      tl.fromTo(
        section.querySelectorAll('.lp-hero-anim-head'),
        { y: 10, opacity: 0.92 },
        { y: 0, opacity: 1, duration: 0.35 },
        0
      );
      // 0.1–0.4s: Subtitle & primary CTA
      tl.fromTo(
        section.querySelectorAll('.lp-hero-anim-sub'),
        { y: 8, opacity: 0.85 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.06 },
        0.1
      );
      // 0.2–0.65s: Receipt unfolds & phone settles (preserving matrix transform)
      if (receipt) {
        tl.fromTo(receipt, { opacity: 0.2, y: 14 }, { opacity: 1, y: 0, duration: 0.45 }, 0.2);
      }
      if (phone && phoneOriginal) {
        tl.to(
          phoneState,
          {
            y: 0,
            o: 1,
            duration: 0.48,
            onUpdate: () => {
              phone.setAttribute(
                'transform',
                `translate(0 ${phoneState.y.toFixed(1)}) ${phoneOriginal}`
              );
              phone.setAttribute('opacity', phoneState.o.toFixed(3));
            },
          },
          0.2
        );
      }
      // 0.45–1.35s: Stem + branching paths draw via independent clip mask (keeps dashes crisp)
      if (stem) {
        const len = typeof stem.getTotalLength === 'function' ? stem.getTotalLength() : 90;
        tl.fromTo(
          stem,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' },
          0.42
        );
      }
      tl.to(clipRect, { attr: { width: 820 }, duration: 0.85, ease: 'power2.inOut' }, 0.52);

      // 0.95–1.65s: April emergency bill lands
      if (bill) {
        tl.fromTo(bill, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.55 }, 0.95);
      }

      // 1.35–2.05s: Outcome amounts count cleanly to April engine values
      const cA = { v: 0 };
      const cB = { v: 0 };
      if (amtA) {
        tl.fromTo(amtA, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35 }, 1.35);
        tl.to(
          cA,
          {
            v: 880_000,
            duration: 0.65,
            ease: 'power2.out',
            onUpdate: () => {
              amtA.textContent = formatHeroOutcome(cA.v);
            },
          },
          1.35
        );
      }
      if (amtB) {
        tl.fromTo(amtB, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35 }, 1.42);
        tl.to(
          cB,
          {
            v: -420_000,
            duration: 0.65,
            ease: 'power2.out',
            onUpdate: () => {
              amtB.textContent = formatHeroOutcome(cB.v);
            },
          },
          1.42
        );
      }

      // 1.8–2.4s: Prediction strip settles
      tl.fromTo(
        section.querySelector('.lp-predict-strip'),
        { y: 12, opacity: 0.9 },
        { y: 0, opacity: 1, duration: 0.45 },
        1.7
      );
    }, sectionRef);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, []);

  // Mobile hero branching connector animation (scoped, StrictMode-safe)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotionNow()) return;
    const ctx = gsap.context(() => {
      const connectors = section.querySelectorAll<SVGPathElement>('.lp-mob-connector-path');
      connectors.forEach((p) => {
        const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 120;
        gsap.fromTo(
          p,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', delay: 0.2 }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  // Playback / rewind stepper
  useEffect(() => {
    if (!playing && !rewinding) return;
    timerRef.current = window.setInterval(() => {
      setMonth((prev) => {
        if (rewinding) {
          if (prev <= 0) {
            setRewinding(false);
            return 0;
          }
          return prev - 1;
        }
        if (prev >= 12) {
          setPlaying(false);
          return 12;
        }
        return prev + 1;
      });
    }, rewinding ? 200 : 420);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [playing, rewinding]);

  const handlePlayReplay = () => {
    setRewinding(false);
    if (month >= 12) setMonth(0);
    setPlaying((p) => !p);
  };

  const handleRewind = () => {
    setPlaying(false);
    if (month <= 0) {
      tlRef.current?.restart();
      return;
    }
    setRewinding(true);
  };

  const handleGuess = (pick: 'a' | 'b') => {
    setGuess(pick);
    setPlaying(false);
    setRewinding(false);
    setMonth(12);
  };

  return (
    <section
      ref={sectionRef}
      className="lp-hero-editorial"
      aria-label="Interactive branching decision timeline"
    >
      <div className="lp-container lp-hero-editorial-head">
        <h1 className="lp-hero-editorial-title lp-hero-anim-head">
          What if you chose <em>differently?</em>
        </h1>
        <p className="lp-hero-editorial-sub lp-hero-anim-sub">
          Predict the outcome. Rewind one choice. See what changed.
        </p>

        <div className="lp-hero-editorial-ctas lp-hero-anim-sub">
          <a
            href="#simulations"
            className="lp-btn lp-btn-dark"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('simulations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            Explore five simulations ↓
          </a>
          {resumeHref && resumeTitle && (
            <Link to={resumeHref} className="lp-btn lp-btn-outline-dark lp-btn-sm">
              Resume · {resumeTitle}
            </Link>
          )}
        </div>
      </div>

      {/* Desktop/Tablet: Full-width authoritative hero.svg */}
      <div className="lp-container lp-hero-art-wrap lp-hero-desktop-art">
        <div
          ref={svgWrapRef}
          className="lp-hero-svg-host"
          dangerouslySetInnerHTML={{ __html: HERO_SVG_MARKUP }}
        />
      </div>

      {/* Mobile (≤700px): Real phone+receipt SVG crop + animated branching connectors + readable HTML cards */}
      <div className="lp-container lp-hero-mobile-flow" aria-label="April comparison summary">
        <div
          className="lp-mob-phone-art"
          dangerouslySetInnerHTML={{ __html: HERO_MOBILE_PHONE_MARKUP }}
        />

        <svg className="lp-mob-connectors" viewBox="0 0 320 34" aria-hidden="true">
          <path
            className="lp-mob-connector-path"
            d="M160 0 V12 Q160 20 148 20 H88 Q80 20 80 28 V34"
            fill="none"
            stroke="#087144"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            className="lp-mob-connector-path"
            d="M160 0 V12 Q160 20 172 20 H232 Q240 20 240 28 V34"
            fill="none"
            stroke="#cc520e"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="160" cy="4" r="4" fill="#092b25" />
        </svg>

        <div className="lp-mob-branches">
          <div className="lp-mob-branch lp-mob-branch--a">
            <span className="lp-mob-kicker">Instalments</span>
            <strong>₹2,000 × 12 months</strong>
            <span className="lp-mob-outcome num">{formatHeroOutcome(activeA)}</span>
          </div>
          <div className="lp-mob-branch lp-mob-branch--b">
            <span className="lp-mob-kicker">Upfront</span>
            <strong>₹21,000 once</strong>
            <span className={`lp-mob-outcome num ${activeB < 0 ? 'lp-mob-short' : ''}`}>
              {formatHeroOutcome(activeB)}
            </span>
          </div>
        </div>

        <div className="lp-mob-bill">
          <strong>
            {month >= 4
              ? 'April · ₹18,000 unexpected bill'
              : month === 0
                ? 'Start · No bill yet'
                : `${MONTHS_LONG[month - 1]} · No emergency bill yet`}
          </strong>
        </div>
      </div>

      {/* Minimal Deep Pine Prediction Strip */}
      <div className="lp-predict-strip">
        <div className="lp-container">
          <div className="lp-strip-minimal-row">
            <button
              type="button"
              className="lp-btn lp-btn-outline-light lp-btn-sm"
              onClick={handleRewind}
            >
              ↶ {rewinding ? 'Rewinding…' : 'Rewind'}
            </button>

            <p className="lp-strip-question" aria-live="polite">
              {guess === null
                ? 'Which leaves more cash in December?'
                : guess === 'b'
                  ? 'Upfront wins in December — +₹3,000 ahead once all instalments end.'
                  : 'Plot twist: upfront wins in December — +₹3,000 ahead once instalments end.'}
            </p>

            <div className="lp-strip-choices">
              <button
                type="button"
                className={`lp-btn lp-btn-sm ${guess === 'a' ? 'lp-btn-lime' : 'lp-btn-outline-light'}`}
                onClick={() => handleGuess('a')}
              >
                Instalments
              </button>
              <button
                type="button"
                className={`lp-btn lp-btn-sm ${guess === 'b' ? 'lp-btn-lime' : 'lp-btn-outline-light'}`}
                onClick={() => handleGuess('b')}
              >
                Upfront
              </button>
            </div>
          </div>

          {/* Quiet live engine readout bar + expandable timeline scrubber */}
          <div className="lp-strip-meta-bar">
            <div className="lp-strip-inline-nums">
              <span>
                Instalments:{' '}
                <strong className="num lp-val-a" data-testid="hero-val-a">
                  {formatINR(activeA)}
                </strong>
              </span>
              <span>
                Upfront:{' '}
                <strong className="num lp-val-b" data-testid="hero-val-b">
                  {formatINR(activeB)}
                </strong>
              </span>
              <span>
                Diff:{' '}
                <strong
                  className={`num ${delta < 0 ? 'lp-val-b' : delta > 0 ? 'lp-val-lime' : ''}`}
                  data-testid="hero-val-delta"
                >
                  {formatINR(delta, { showPlus: delta > 0 })}
                </strong>
              </span>
              <span className="lp-month-pill">
                {month === 0 ? 'Start' : `${MONTHS_SHORT[month - 1]} (${month}/12)`}
              </span>
            </div>

            <button
              type="button"
              className="lp-strip-expand-btn"
              aria-expanded={controlsOpen}
              onClick={() => setControlsOpen((o) => !o)}
            >
              {controlsOpen ? 'Hide timeline −' : 'Timeline & controls +'}
            </button>
          </div>

          {controlsOpen && (
            <div className="lp-strip-expanded">
              <div className="lp-scrubber-row">
                <button
                  type="button"
                  className="lp-btn lp-btn-outline-light lp-btn-sm"
                  onClick={handlePlayReplay}
                >
                  {playing ? 'Pause' : month >= 12 ? 'Replay' : 'Play'}
                </button>
                <button
                  type="button"
                  className="lp-btn lp-btn-outline-light lp-btn-sm"
                  onClick={() => {
                    setPlaying(false);
                    setRewinding(false);
                    setMonth(4);
                  }}
                >
                  Apr shock
                </button>
                <input
                  type="range"
                  className="lp-range"
                  aria-label="Timeline month scrubber"
                  min={0}
                  max={12}
                  value={month}
                  onChange={(e) => {
                    setPlaying(false);
                    setRewinding(false);
                    setMonth(Number(e.target.value));
                  }}
                />
              </div>
              <p className="lp-event-note" style={{ marginTop: '8px' }}>
                {MONTH_NOTES[month]}
                {remA > 0 ? ` (Instalments still owe ${formatINR(remA)}.)` : ''}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
