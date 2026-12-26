import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { LabId } from '@/domain/types';
import { getLabIllustrationRaw, prefersReducedMotionNow, prepareSvgMarkup } from './svgInline';

interface ScenarioDef {
  id: LabId;
  num: string;
  title: string;
  meta: string;
  duration: string;
  question: string;
}

const SCENARIOS: readonly ScenarioDef[] = [
  {
    id: 'salary',
    num: '01',
    title: 'First salary',
    meta: '01 / FIRST SALARY · 12 MONTHS',
    duration: '12 months',
    question: 'Pay now or pay monthly?',
  },
  {
    id: 'water',
    num: '02',
    title: 'Campus water',
    meta: '02 / CAMPUS WATER · 4 DAYS',
    duration: '4 days',
    question: 'How much water will you save?',
  },
  {
    id: 'news',
    num: '03',
    title: 'Newsroom',
    meta: '03 / NEWSROOM · 4 ROUNDS',
    duration: '4 rounds',
    question: 'Can you trust a flagged story?',
  },
  {
    id: 'business',
    num: '04',
    title: 'Print shop',
    meta: '04 / PRINT SHOP · 4 DAYS',
    duration: '4 days',
    question: 'How many posters will you print?',
  },
  {
    id: 'energy',
    num: '05',
    title: 'Power grid',
    meta: '05 / POWER GRID · 4 HOURS',
    duration: '4 hours',
    question: 'Can you avoid a power cut?',
  },
];

function animateScenarioSvg(svg: SVGSVGElement, id: LabId): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const q = (name: string) => svg.querySelector<SVGElement>(`[data-am-id="${name}"]`);

  if (id === 'salary') {
    const phone = q('salary-phone');
    const coin = q('salary-coin');
    const upfront = q('salary-upfront');
    const labels = q('salary-labels');
    const stubs = Array.from(svg.querySelectorAll<SVGGElement>('[data-am-id^="salary-stub-"]'));

    if (phone) tl.fromTo(phone, { opacity: 0.2, y: 20 }, { opacity: 1, y: 0, duration: 0.55 }, 0);
    if (stubs.length > 0) {
      tl.fromTo(
        stubs,
        { opacity: 0, scale: 0.88, svgOrigin: '335 356' },
        { opacity: 1, scale: 1, svgOrigin: '335 356', duration: 0.5, stagger: 0.035, ease: 'back.out(1.2)' },
        0.15
      );
    }
    if (upfront) tl.fromTo(upfront, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.5 }, 0.25);
    if (coin) tl.fromTo(coin, { scale: 0.5, opacity: 0, transformOrigin: 'center center' }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.4)' }, 0.42);
    if (labels) tl.fromTo(labels, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35 }, 0.6);
    return tl;
  }

  if (id === 'water') {
    const valve = q('water-valve');
    const stream = q('water-stream');
    const level = q('water-level');
    const bubbles = q('water-bubbles');
    const spill = q('water-spill');
    const amount = q('water-amount') as SVGTextElement | null;

    // Single deterministic animation progress source (canonical preview):
    // 500 L opening + 200 L inflow → 600 L capacity → 100 L overflow strictly AFTER capacity.
    const state = { p: 0 };
    const dotNodes = bubbles ? Array.from(bubbles.querySelectorAll('circle')) : [];

    const applyWaterState = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      const inflowL = clamped * 200; // 0 -> 200 L total incoming
      const storedL = Math.min(600, 500 + inflowL); // strictly capped at 600 L
      const overflowL = Math.max(0, 500 + inflowL - 600); // strictly 0 until capacity reached

      if (valve) {
        gsap.set(valve, { rotation: clamped * 180, svgOrigin: '64 262' });
      }
      if (stream) {
        const sOp = clamped > 0.02 && clamped < 0.99 ? 1 : clamped >= 0.99 ? 0.55 : 0;
        gsap.set(stream, { opacity: sOp });
      }
      if (level) {
        // y=44 corresponds to 500 L; y=0 corresponds to full 600 L capacity
        const fillFraction = (storedL - 500) / 100; // 0..1
        gsap.set(level, { y: 44 * (1 - fillFraction) });
      }
      if (spill) {
        // Zero overflow strictly below 600 L capacity
        const spOp = overflowL <= 0 ? 0 : Math.min(0.95, overflowL / 35);
        gsap.set(spill, { opacity: spOp });
      }
      if (dotNodes.length > 0) {
        dotNodes.forEach((d, idx) => {
          const thr = 0.05 + (idx / dotNodes.length) * 0.45;
          gsap.set(d, { opacity: clamped >= thr ? 0.9 : 0, y: clamped >= thr ? -4 * (clamped - thr) : 8 });
        });
      }
      if (amount) {
        amount.textContent = `${Math.round(storedL)} L stored`;
      }
    };

    applyWaterState(0);
    tl.to(state, {
      p: 1,
      duration: 1.5,
      ease: 'power1.inOut',
      onUpdate: () => applyWaterState(state.p),
    });
    return tl;
  }

  if (id === 'news') {
    const back = q('newsroom-back');
    const mid = q('newsroom-middle');
    const front = q('newsroom-front');
    const lens = q('newsroom-lens');
    const flag = q('newsroom-flag');

    if (back) tl.fromTo(back, { opacity: 0, x: 36 }, { opacity: 1, x: 0, duration: 0.48 }, 0);
    if (mid) tl.fromTo(mid, { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.48 }, 0.1);
    if (front) tl.fromTo(front, { opacity: 0.2, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 0.16);
    if (lens) {
      tl.fromTo(lens, { opacity: 0, x: -85, y: 16 }, { opacity: 1, x: 0, y: 0, duration: 0.85, ease: 'power2.inOut' }, 0.35);
    }
    if (flag) {
      tl.fromTo(flag, { opacity: 0, scaleY: 0, transformOrigin: 'top center' }, { opacity: 1, scaleY: 1, duration: 0.4, ease: 'back.out(1.4)' }, 0.95);
    }
    return tl;
  }

  if (id === 'business') {
    const posters = Array.from(svg.querySelectorAll<SVGGElement>('[data-am-id^="print-poster-"]'));
    const roller = q('print-roller');
    const sheet = q('print-sheet');

    if (roller) tl.fromTo(roller, { y: -12, opacity: 0.7 }, { y: 0, opacity: 1, duration: 0.45 }, 0);
    if (sheet) tl.fromTo(sheet, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55 }, 0.18);
    if (posters.length > 0) {
      tl.fromTo(
        posters,
        { opacity: 0, y: 32, scale: 0.92, transformOrigin: 'center bottom' },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.08, ease: 'back.out(1.2)' },
        0.2
      );
    }
    return tl;
  }

  // energy / power grid — explicitly animate TO visible opacity: 1
  const tower = q('grid-tower');
  const limit = q('grid-limit');
  const hours = [q('grid-hour-1'), q('grid-hour-2'), q('grid-hour-3'), q('grid-hour-4')].filter(
    Boolean
  ) as SVGElement[];
  const windows = Array.from(svg.querySelectorAll<SVGRectElement>('[data-am-id^="grid-windows-"] rect'));

  if (tower) {
    tl.fromTo(
      tower,
      { opacity: 0.25, scaleY: 0.35, transformOrigin: 'bottom center' },
      { opacity: 1, scaleY: 1, duration: 0.55 },
      0
    );
  }
  if (hours.length > 0) {
    tl.fromTo(hours, { opacity: 0.15, y: 18 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.09 }, 0.18);
  }
  if (windows.length > 0) {
    tl.fromTo(windows, { opacity: 0.15 }, { opacity: 1, duration: 0.22, stagger: 0.015 }, 0.42);
  }
  if (limit) {
    tl.fromTo(limit, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45 }, 0.72);
  }
  return tl;
}

interface ScenarioExplorerProps {
  onLaunch: (labId: LabId) => void;
  busyId: LabId | null;
}

export function ScenarioExplorer({ onLaunch, busyId }: ScenarioExplorerProps) {
  const [selected, setSelected] = useState<LabId>('salary');
  const activeIdx = Math.max(0, SCENARIOS.findIndex((s) => s.id === selected));
  const active = SCENARIOS[activeIdx]!;

  const artHostRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  const svgMarkup = useMemo(
    () => prepareSvgMarkup(getLabIllustrationRaw(active.id), `am-sc-${active.id}`),
    [active.id]
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setInView(true);
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const host = artHostRef.current;
    if (!host) return;
    const svg = host.querySelector('svg');
    if (!svg) return;

    tlRef.current?.kill();
    if (prefersReducedMotionNow()) {
      // Ensure canonical water settled state under reduced motion (600 L stored + overflow visible)
      if (active.id === 'water') {
        const amt = svg.querySelector<SVGTextElement>('[data-am-id="water-amount"]');
        const lvl = svg.querySelector<SVGGElement>('[data-am-id="water-level"]');
        const sp = svg.querySelector<SVGGElement>('[data-am-id="water-spill"]');
        if (amt) amt.textContent = '600 L stored';
        if (lvl) lvl.setAttribute('transform', 'translate(0 0)');
        if (sp) sp.setAttribute('opacity', '0.92');
      }
      return;
    }

    const ctx = gsap.context(() => {
      tlRef.current = animateScenarioSvg(svg, active.id);
    }, host);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [active.id, inView]);

  const selectScenario = (id: LabId, idx: number) => {
    setSelected(id);
    const btn = tabRefs.current[idx];
    if (btn && window.innerWidth <= 1024) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const stepScenario = (dir: -1 | 1) => {
    const nextIdx = (activeIdx + dir + SCENARIOS.length) % SCENARIOS.length;
    selectScenario(SCENARIOS[nextIdx]!.id, nextIdx);
  };

  return (
    <section
      ref={sectionRef}
      id="simulations"
      className="lp-explorer-section"
      aria-labelledby="explorer-title"
    >
      <div className="lp-container">
        <h2 id="explorer-title" className="lp-section-title" style={{ color: 'var(--lp-ivory)' }}>
          Five situations. Countless consequences.
        </h2>
        <p className="lp-section-sub" style={{ color: 'var(--lp-ivory-muted)', marginBottom: 0 }}>
          Pick a lab to try a decision.
        </p>

        <div className="lp-explorer-grid lp-explorer-grid--editorial">
          <div className="lp-scenario-list-wrap">
            <div className="lp-scenario-list" role="tablist" aria-label="Choose a simulation scenario">
              <span
                className="lp-scenario-indicator"
                aria-hidden="true"
                style={{ transform: `translateY(${activeIdx * 100}%)` }}
              />
              {SCENARIOS.map((s, idx) => (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected === s.id}
                  className={`lp-scenario-tab ${selected === s.id ? 'lp-scenario-tab--active' : ''}`}
                  onClick={() => selectScenario(s.id, idx)}
                >
                  <span className="lp-scenario-tab-title">
                    <span className="lp-scenario-num">{s.num}</span>
                    {s.title}
                  </span>
                  <span className="lp-scenario-tab-meta">{s.duration}</span>
                </button>
              ))}
            </div>

            <div className="lp-scenario-mob-nav" aria-label="Switch scenario">
              <button type="button" className="lp-icon-btn lp-mob-nav-btn" aria-label="Previous scenario" onClick={() => stepScenario(-1)}>
                ‹
              </button>
              <span className="num" style={{ fontSize: '12px', color: 'var(--lp-ivory-muted)' }}>
                {active.num} / 05
              </span>
              <button type="button" className="lp-icon-btn lp-mob-nav-btn" aria-label="Next scenario" onClick={() => stepScenario(1)}>
                ›
              </button>
            </div>
          </div>

          <div className="lp-scenario-ivory-panel" role="tabpanel">
            <div
              key={active.id}
              ref={artHostRef}
              className="lp-scenario-svg-host"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
            <div className="lp-scenario-panel-footer lp-scenario-panel-footer--left">
              <p className="lp-scenario-meta">{active.meta}</p>
              <h3 className="lp-scenario-question">{active.question}</h3>
              <button
                type="button"
                className="lp-btn lp-btn-dark"
                disabled={busyId !== null}
                onClick={() => onLaunch(active.id)}
              >
                {busyId === active.id ? 'Opening…' : `Launch ${active.title}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
