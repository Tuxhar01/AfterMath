# Design direction / The decision ledger

A quiet editorial workspace with an instrument for exploring time. Study.html is the calibrated visual target for the April comparison. Preserve its composition and hierarchy. Production must add real controls and full accessibility. Do not ship the static study as a route.

## Brand and tokens

A single continuous stroke splits into two paths around a choice point. Draw a custom SVG symbol using this geometry, paired with lowercase aftermath. Repeat the geometry in chart forks and timeline handles. Keep pages predominantly warm paper with deep pine navigation and fine ledger rules. Lime marks the next action. Avoid decorative neon, glass, gradient blobs, fake partner logos, generic stock imagery, chat bubbles, card grids and KPI walls.

Use local licensed fonts with license files. Newsreader medium for narrative headlines and major outcomes, Manrope for UI, IBM Plex Mono for dates and small labels. Verify ₹ and minus sign at every weight. Fallback Georgia, Arial and monospace. Use tabular numerals. Headlines 64/68 desktop, 38/42 mobile. Body 16/25, labels 12/18, buttons 15/20. Limit narrative to 62 characters per line on average.

~~~css
:root {
 --paper:#f6f5ef; --ink:#172c29; --pine:#112f2a; --muted:#475c56;
 --panel:#e6ede2; --rule:#b9c6bd; --action:#cff289; --a:#006c5f;
 --b:#a44224; --gap:#f2e7dc; --focus:#184ec8;
 --radius:8px; --space:4px; --shell:1248px; --ease:cubic-bezier(.2,.7,.2,1);
}
~~~

Use 12 columns, 24px gutters, 5vw outer margins. At 800–1099 use eight columns. Below 800 stack in reading order, 16px margins. On mobile use compact dates, a persistent action above safe area, and a full-screen assumptions sheet. Never hide the consequence or comparison behind hover. Avoid dense SVG text on mobile, regenerate tick positions and show an accessible table.

## Screen choreography

1. **Home** — top navigation Labs, History and Settings. Headline “Live with a decision. Then change it.” A large interactive receipt occupies the right half. Changing phone terms animates the two payment paths. No solution spoilers in baseline mode. Beneath the fold use a typographic index with bespoke diagrams of each lab.
2. **Decision desk** — horizontal month rail, current date in ink, unseen months blank. Left eight columns hold a short human scene and a realistic artifact such as an invoice, transport ticket or job email. Right rail holds opening position, known bills and assumptions. Choose from bordered radio rows then predict in an inline worksheet. A single primary action “Commit April” becomes available with complete inputs or explicit unsure. Explain disabled state.
3. **Receipt** — unfold line items sequentially over 240 ms. Show forecast, outcome and signed discrepancy with cause. “Change one decision” opens the fork picker. Secondary action “Continue to May”. Unknown outcomes never appear on the rail.
4. **Replay** — follow Study.html. Add branch selector, month scrubber with arrow keys, line/table switch, “Keep original”, “Save alternative” and “Continue from here”. Animate the new path from the first divergence in 360 ms. Lock identical scales including zero. Use straight segments, no smoothed overshoot. Negative gaps use text as well as shading.
5. **Repair** — one variable and one prediction at a time. Recompute on input with numeric alternative to dragging. Ask for explanation before revealing a worked example. No AI chat layout.
6. **Transfer** — remove the month rail, context clues and help widgets. Retain reading and accessibility controls. Explicit submit and progress. Report shows a before/after evidence ledger with original rationale, one next step and optional follow-up.
7. **Other labs** — replace the salary artifact with tank cutaway, editorial evidence matrix, shop order book and hourly load profile. Preserve the same interaction grammar. History uses compact rows with date, progress and resume. Clear empty state “Your first decision will appear here.”

## Interaction quality

Use 120 ms hover and 180 ms panels. Respect reduced motion with immediate state updates. Never use animation as a loading delay. Target WCAG 2.2 AA. Visible focus with 3px offset, 44px touch targets, semantic fieldsets, text errors, modal focus return, live summary after commit and skip link. Support zoom, forced colors, no motion, keyboard-only and screen readers. Avoid color-only signals. Confirm destructive actions. All empty, busy, disabled, invalid, offline and recovery states need designed copy. Review screenshots for clipping, inconsistent baselines, unreadable numbers and redundant chrome.
