import { useEffect, useRef, useState } from 'react';

const STAGES = [
  {
    num: '01',
    title: 'Decide',
    desc: 'Begin with a grounded scenario, transparent assumptions, and a concrete artifact—like a retail phone receipt or a utility bill.',
  },
  {
    num: '02',
    title: 'Experience',
    desc: 'Predict what happens before clicking commit. Advance through time and watch unexpected shocks hit your actual balance.',
  },
  {
    num: '03',
    title: 'Rewind',
    desc: 'Change a single decision while keeping every later choice and event identical. Watch the exact moment two futures diverge.',
  },
  {
    num: '04',
    title: 'Understand',
    desc: 'Aftermath checks your reasoning—not just your number—with neutral follow-up probes and interactive explanations.',
  },
  {
    num: '05',
    title: 'Apply',
    desc: 'Prove the principle inside an unfamiliar situation with zero hints, locked first attempts, and a transparent evidence report.',
  },
] as const;

export function ScrollStory() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stageIdx);
            if (Number.isInteger(idx)) setActive(idx);
          }
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0.1 }
    );
    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="lp-ivory" aria-labelledby="story-title">
      <div className="lp-container">
        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-emerald)', margin: '0 0 10px' }}>
          How Aftermath works
        </p>
        <h2 id="story-title" className="lp-section-title">
          The best way to understand a decision is to live it.
        </h2>
        <p className="lp-section-sub" style={{ color: 'var(--lp-ink-muted)' }}>
          Five deliberate stages turn everyday intuition into transferable reasoning.
        </p>

        <div className="lp-story-layout">
          <div className="lp-story-steps">
            {STAGES.map((stage, i) => (
              <button
                key={stage.num}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                data-stage-idx={i}
                type="button"
                className={`lp-story-step ${active === i ? 'lp-story-step--active' : ''}`}
                onClick={() => setActive(i)}
                aria-pressed={active === i}
              >
                <span className="lp-story-num">{stage.num}</span>
                <h3 className="lp-story-heading">{stage.title}</h3>
                <p className="lp-story-desc">{stage.desc}</p>
              </button>
            ))}
          </div>

          <div className="lp-story-stage" aria-live="polite">
            <div key={active} className="lp-story-card-inner">
              {active === 0 && (
                <div>
                  <span className="lp-story-num">Artifact · Retail quote</span>
                  <h3 className="lp-story-heading" style={{ marginBottom: '16px' }}>Phone upgrade offer</h3>
                  <div className="ledger-row"><span>12 monthly instalments</span><strong className="num">₹2,000 / mo</strong></div>
                  <div className="ledger-row"><span>Buy outright today</span><strong className="num">₹21,000 once</strong></div>
                  <div className="ledger-row"><span>Keep current working phone</span><strong className="num">₹0</strong></div>
                  <div className="ledger-row ledger-row--strong"><span>Salary net / base essentials</span><span className="num">₹30,000 / ₹24,000</span></div>
                </div>
              )}
              {active === 1 && (
                <div>
                  <span className="lp-story-num">April · Month 04 of 12</span>
                  <h3 className="lp-story-heading" style={{ marginBottom: '16px' }}>Unexpected care bill arrives</h3>
                  <div className="ledger-row"><span>Care bill due</span><strong className="num tone-b">−₹18,000</strong></div>
                  <div className="ledger-row"><span>Path A (Instalments) balance</span><strong className="num tone-a">₹8,800</strong></div>
                  <div className="ledger-row ledger-row--strong"><span>Path B (Upfront) balance</span><span className="num tone-b">−₹4,200 (gap)</span></div>
                  <p className="lp-story-desc" style={{ marginTop: '14px' }}>
                    Low total cost can still fail in the short run when a shock hits before savings recover.
                  </p>
                </div>
              )}
              {active === 2 && (
                <div>
                  <span className="lp-story-num">Rewind · Single-variable replay</span>
                  <h3 className="lp-story-heading" style={{ marginBottom: '16px' }}>Same year. One changed choice.</h3>
                  <svg viewBox="0 0 360 120" style={{ width: '100%', display: 'block', margin: '10px 0 14px' }} aria-hidden="true">
                    <line x1="20" y1="80" x2="340" y2="80" stroke="#9cb1a7" strokeDasharray="4 4" />
                    <path d="M20 60 L120 44 L220 34 L340 50" fill="none" stroke="#087f68" strokeWidth="3.5" />
                    <path d="M20 60 L120 96 L220 68 L340 36" fill="none" stroke="#c76835" strokeWidth="3.5" strokeDasharray="7 5" />
                    <circle cx="20" cy="60" r="6" fill="#092b25" />
                  </svg>
                  <p className="lp-story-desc">
                    Only January changes. Every later bill and decision replays identically through December, where B overtakes A by <strong className="num">+₹3,000</strong>.
                  </p>
                </div>
              )}
              {active === 3 && (
                <div>
                  <span className="lp-story-num">Neutral follow-up probe</span>
                  <h3 className="lp-story-heading" style={{ marginBottom: '14px' }}>
                    “Did you compare the monthly payment or the total cost?”
                  </h3>
                  <p className="lp-story-desc">
                    Aftermath separates arithmetic slips from conceptual misconceptions and offers an interactive variable slider before revealing any worked example.
                  </p>
                </div>
              )}
              {active === 4 && (
                <div>
                  <span className="lp-story-num">Transfer · Fresh context</span>
                  <h3 className="lp-story-heading" style={{ marginBottom: '14px' }}>Theatre costume loan</h3>
                  <p className="lp-story-desc" style={{ marginBottom: '12px' }}>
                    30 costumes in stock. Both plans lend 24 overall, yet Thursday’s show needs 10 on hand.
                  </p>
                  <div className="ledger-row"><span>Plan A: lend 24 today</span><strong className="num tone-b">6 left Thu</strong></div>
                  <div className="ledger-row ledger-row--strong"><span>Plan B: lend 12 now, 12 after Thu</span><span className="num tone-a">18 left Thu</span></div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--lp-rule-light)', paddingTop: '14px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--lp-ink-muted)' }}>
                Stage {STAGES[active]!.num} of 05
              </span>
              <button
                type="button"
                className="lp-btn lp-btn-outline-dark lp-btn-sm"
                onClick={() => setActive((a) => (a + 1) % STAGES.length)}
              >
                Next stage →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
