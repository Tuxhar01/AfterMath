# Aftermath — Proposed Future Controlled Student Study

This protocol outlines how Aftermath can be evaluated rigorously with consenting adult learners once human recruitment begins (current status: **`N = 0`**, ready to launch). Existing facilitator templates live in `evaluation/PILOT_GUIDE.md`, `evaluation/CONSENT.md`, `evaluation/PARTICIPANT_INSTRUCTIONS.md`, `evaluation/FEEDBACK.md`, `evaluation/BLIND_REVIEW.md`, and `OWNER_PILOT_CHECKLIST.md`.

## Study Design

- **Primary lab & level:** `First Salary — Explorer` (canonical 12-month scenario) launched directly from `https://aftermath-three.vercel.app/labs` so participants do **not** see the landing-page hero answer reveal before completing the baseline.
- **Target cohort:** `10–20` consenting adult university or bootcamp students (secondary labs evaluated separately).
- **Counterbalancing:** Randomly assign participants `1:1` to Form A → B or Form B → A for baseline → transfer, reserving Form C for delayed retention.
- **Anonymous tracking:** Assign anonymous participant codes (e.g. `P-01` through `P-20`). Keep raw CSV exports outside version control.

## Standardized Procedure

1. **Consent & briefing** — Plain-language voluntary consent with zero-penalty withdrawal.
2. **Unassisted baseline** — Complete baseline assessment (answer + reasoning + confidence) prior to simulation hints or worked examples.
3. **Interactive simulation & counterfactual rewind** — Commit decisions, record predictions, inspect consequences, and run at least one single-variable rewind comparison.
4. **Targeted repair & practice** — Complete interactive repair exercises drawn exclusively from the isolated `practice` bank.
5. **Independent transfer** — Complete the alternate scored form unassisted on first attempt.
6. **Optional delayed retention (Form C)** — Complete 3–7 days later to assess retention beyond immediate post-test.
7. **Anonymous export & ingestion** — Share downloaded JSON/CSV exports for analysis with:
   ```bash
   node scripts/evaluate-pilot.mjs path/to/real-pilot.csv
   node scripts/generate-pilot-report.mjs path/to/real-pilot.csv
   ```

## Pre-Specified Metrics

- `N` started, completed unaided, paired, missing, and delayed.
- Mean baseline and transfer accuracy (%), individual paired gains (percentage points), mean and median paired gain.
- High-confidence error frequency (pre vs post) and right-answer/wrong-reason frequency.
- Independent transfer rate following assisted repair.
- Qualitative usability and confusion points from `evaluation/FEEDBACK.md`.
