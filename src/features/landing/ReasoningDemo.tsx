import { useState } from 'react';

const STEPS = [
  { id: 'compare', label: '1. Same answer' },
  { id: 'probe', label: '2. Follow-up probe' },
  { id: 'repair', label: '3. Transfer test' },
] as const;

export function ReasoningDemo() {
  const [step, setStep] = useState<'compare' | 'probe' | 'repair'>('compare');

  return (
    <section className="lp-sage" aria-labelledby="reasoning-title">
      <div className="lp-container">
        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--lp-emerald)', margin: '0 0 10px' }}>
          Illustrative example · Why reasoning matters
        </p>
        <h2 id="reasoning-title" className="lp-section-title">
          A correct answer can hide a misunderstanding.
        </h2>
        <p className="lp-section-sub" style={{ color: 'var(--lp-ink-muted)' }}>
          Prompt: <strong>“A container starts with 9 L. You remove 7 L first, then add 12 L. What is the lowest level reached?”</strong>{' '}
          Both fictional students pick <strong>2 L</strong>—yet only one understands why.
        </p>

        <div className="lp-demo-steps" role="tablist" aria-label="How Aftermath examines reasoning">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={step === s.id}
              className={`lp-demo-step-pill ${step === s.id ? 'lp-demo-step-pill--active' : ''}`}
              onClick={() => setStep(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="lp-compare-students" aria-live="polite">
          <div className="lp-student-panel lp-student-panel--sound">
            <span className="lp-tag-inline lp-tag-sound">Student A · Sound reasoning</span>
            <p style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px' }}>
              Answer: <span className="num">2 L</span>
            </p>
            {step === 'compare' && (
              <p className="lp-story-desc">
                “I checked the level right after removing 7 L (9 − 7 = 2 L) before the 12 L refill arrived.”
              </p>
            )}
            {step === 'probe' && (
              <p className="lp-story-desc">
                Aftermath records <strong>both outcome and rationale matched (1/1)</strong> and moves Student A directly to a fresh context.
              </p>
            )}
            {step === 'repair' && (
              <p className="lp-story-desc">
                In a new theatre-costume constraint problem, Student A applies the exact same event-order rule independently.
              </p>
            )}
          </div>

          <div className="lp-student-panel lp-student-panel--probe">
            <span className="lp-tag-inline lp-tag-probe">Student B · Right answer, wrong assumption</span>
            <p style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px' }}>
              Answer: <span className="num">2 L</span>
            </p>
            {step === 'compare' && (
              <p className="lp-story-desc">
                “I subtracted 7 from 9 because it was the first step—usually I just look at the final amount after everything settles.”
              </p>
            )}
            {step === 'probe' && (
              <p className="lp-story-desc">
                Aftermath flags <strong>right value, uncertain reason</strong> and asks a neutral check: <em>“If 12 L arrived after the bill is due, can you spend it early?”</em>
              </p>
            )}
            {step === 'repair' && (
              <p className="lp-story-desc">
                An interactive repair slider moves the timing of an unexpected bill before Student B retries a fresh example (logged separately as assisted practice).
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
