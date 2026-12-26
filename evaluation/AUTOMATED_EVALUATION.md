# Aftermath — Automated Evaluation Report

> **Scientific Integrity Notice:** Every learner session analyzed in this automated evaluation is **Synthetic simulation — not human participant data.** Real human participants remain **`N = 0`**. No student outcomes, testimonials, empirical assessment equivalence, or human completion rates are claimed.

## Scope & Reproducibility

- **Target production revision:** `86fed9b832c3ade599c7902a680394515348347c` (`https://aftermath-three.vercel.app`)
- **PRNG Seed:** `20261227` (deterministic Mulberry32)
- **Total synthetic sessions:** `600` (`5 labs × 4 difficulty levels × 10 behavioural profiles × 3 repetitions`), executed locally against the real TypeScript domain, grading, diagnosis, content, and CSV export modules — zero bulk traffic sent to production.
- **Reproduce locally:**
  ```bash
  node scripts/run-synthetic-validation.mjs
  node scripts/generate-phase15-charts.mjs
  ```

## Summary of Automated Verification Checks (`24/24 PASS`)

| Domain | Passed | Key Measured Coverage |
|---|---:|---|
| Mathematical & counterfactual invariants | `9/9` | `9,216` canonical Salary paths + `200` randomized Salary level paths + `52` each for Water, News, Business, Energy (`9,624` total paths, `0` failures) |
| Educational logic & bank integrity | `10/10` | `51` unique scored A/B/C items + `6` isolated practice items (`0` overlap, `0` leakage hits), corroboration rules, probe triggers, assisted exclusion, missing-data withholding |
| Evaluator pipeline & CSV security | `5/5` | Exact match on 600-session CSV (`meanGain=10.51`, `median=0`), `N=0` on empty real template, duplicate ID exclusion, out-of-range exclusion, formula-injection neutralization (`6/6`) |

## Synthetic Behavioural Profile Results (`n = 600`, seed `20261227`)

| Profile | n | Paired | Missing | Delayed | Mean Pre % | Mean Post % | Mean Gain (pts) | Key Diagnostic Verification |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `correct_conceptual` | 60 | 60 | 0 | 0 | 100.0 | 100.0 | 0.0 | 0 false-positive misconceptions |
| `consistently_high` | 60 | 60 | 0 | 60 | 100.0 | 100.0 | 0.0 | 100% delayed retention verified |
| `underconfident_correct` | 60 | 60 | 0 | 0 | 100.0 | 100.0 | 0.0 | Low confidence does not penalize sound reasoning |
| `improves_after_repair` | 60 | 60 | 0 | 60 | 0.0 | 100.0 | +100.0 | 60/60 delayed · 0 misconceptions left confirmed after transfer |
| `right_answer_wrong_reason` | 60 | 60 | 0 | 0 | 0.0 | 0.0 | 0.0 | **288** concealed-misconception flags caught · **72** corroborated |
| `overconfident_incorrect` | 60 | 60 | 0 | 0 | 0.0 | 0.0 | 0.0 | **144** pre + **144** post high-confidence errors · **72** corroborated |
| `persistent_misconception` | 60 | 60 | 0 | 60 | 0.0 | 0.0 | 0.0 | 0% delayed · **72** corroborated misconceptions |
| `repeated_identical_mistake` | 60 | 60 | 0 | 0 | 0.0 | 0.0 | 0.0 | **72** corroborated misconceptions |
| `random_guessing` | 60 | 60 | 0 | 0 | 10.8 | 5.4 | −5.4 | Matches joint option × rationale guessing floor (~8–11%) |
| `incomplete_abandoned` | 60 | 0 | 60 | 0 | N/A | N/A | N/A | Paired gain strictly withheld (`null`, not `0`) |

*Note on `72` corroborated misconceptions:* First Salary tracks `2` concepts (`2 × 12 = 24` lab-concept trails per profile) and the other four labs track `1` concept each (`4 × 12 = 48`), summing to exactly `72` corroboratable concept trails per 60-session profile.

## Evaluator Pipeline Cross-Check

- **600-session synthetic CSV (`evidence/phase15/synthetic/synthetic-pilot.csv`):**
  - `nStarted = 600`, `nPaired = 540`, `nMissing = 60`, `nDelayed = 180`
  - `meanBaselinePct = 34.54%`, `meanTransferPct = 45.05%`, `meanPairedGainPts = 10.51`, `medianPairedGainPts = 0`, `completionRatePct = 90.0%`, `transferAfterRepair = 60/60`
  - Exact match with independent JavaScript aggregation.
- **Empty real pilot template (`evaluation/pilot-template.csv`):**
  - `nStarted = 0`, `nPaired = 0`, `meanPairedGainPts = null`, `completionRatePct = null` (withheld as required).
- **Adversarial CSV cases:** Duplicate IDs excluded (`P-01`), out-of-range scores excluded (`99`, `-1`), and spreadsheet formula-injection prefixes (`=`, `+`, `@`, `-`, leading whitespace + `=`, `\t=`) neutralized while preserving legitimate negative numbers (`-4200`, `-42.5`) and `₹` currency formatting.

## Artifacts Generated

- `evidence/phase15/synthetic/validation-report.json` (git-ignored)
- `evidence/phase15/synthetic/synthetic-pilot.csv` (git-ignored, strictly separated from real pilot data)
- `evidence/phase15/synthetic/synthetic-sessions.json` (git-ignored)
- `evidence/phase15/charts/01-math-verification-coverage.svg`
- `evidence/phase15/charts/02-lab-level-coverage-matrix.svg`
- `evidence/phase15/charts/03-synthetic-profile-diagnostics.svg`
- `evidence/phase15/charts/04-production-lighthouse-summary.svg`
- `evidence/phase15/charts/05-validation-scorecard.svg`
