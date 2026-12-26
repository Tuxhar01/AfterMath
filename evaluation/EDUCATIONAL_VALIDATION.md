# Aftermath — Educational Logic & Curriculum Validation

> **Scientific Integrity Notice:** Automated verification validates software behaviour against authored curriculum rules and independently derived keys. It does **not** establish empirical item equivalence or human learning effectiveness (`N = 0`).

## Assessment Bank Architecture (`57` Unique Items)

- **Scored forms (`51` items):** Separate `A`, `B`, and `C` (delayed retention) forms across all five labs, with at least **2 non-applied independent items per concept per form** plus applied constraint/transfer challenges.
- **Practice / retry bank (`6` items):** `form: 'practice'` items in `src/content/probeBank.ts` used inside Repair so worked examples and retries **never expose upcoming scored items**.
- **Phase 14.2 Item-Level Audit:** All `57/57` items independently solved and audited (`57 PASS · 0 WARN · 0 FAIL`) in `evaluation/ITEM_LEVEL_AUDIT.md`.

## Verified Instructional & Diagnostic Rules

Every rule below was verified in `scripts/run-synthetic-validation.mjs` using positive controls, negative controls, and 600 seeded synthetic learner sessions:

| Check ID | Educational Rule | Verified Result |
|---|---|---|
| `EDU-BANK-ISOLATION` | Practice/retry bank shares zero IDs or prompts with scored A/B/C banks | PASS (`idOverlap=0`, `promptOverlap=0`) |
| `EDU-ABC-UNIQUE` | All 51 scored A/B/C items have unique prompts | PASS (`51/51` unique) |
| `EDU-FORM-COVERAGE` | Every lab has ≥2 non-applied items per concept in A, B, and C | PASS (`0` gaps) |
| `EDU-MISC-NO-FP-SINGLE` | A single independent error does **not** confirm a misconception | PASS (`needs_more_evidence`) |
| `EDU-MISC-CONFIRM-TWO` | Two corroborating independent errors with the same code confirm a misconception | PASS (`confirmed_misconception`) |
| `EDU-RAWR-PROBE` | Correct numerical answer + wrong rationale scores `0` and triggers a follow-up probe | PASS (`needsProbe=true`, `score=0`) |
| `EDU-ARITH-SLIP` | Wrong numerical answer + correct rationale classifies as `arithmetic_slip` (no conceptual probe) | PASS (`arithmetic_slip`, `needsProbe=false`) |
| `EDU-ASSISTED-EXCL` | Assisted retry success never counts toward independent transfer mastery or paired gain | PASS (`independentTransferSucceeded=null`) |
| `EDU-MISSING-WITHHELD` | Incomplete baseline withholds paired gain (`null`, never coerced to `0`) | PASS (`null`) |
| `EDU-NO-LEAKAGE` | Zero items embed worked explanations inside their own prompts | PASS (`0` hits) |

## Concept-to-Counterfactual Mapping

When a misconception is confirmed or ambiguous, `getCounterfactualRecommendation` links the diagnosis directly to a single-variable experiment inside the relevant lab:

- **First Salary (`equal_horizon_total`)** → Fork Month 1 (12 instalments vs Buy outright)
- **First Salary (`timing_minimum`)** → Fork Month 4 (Pay bill in full vs Three instalments)
- **Campus Water (`stock_flow`)** → Fork Day 1 (Essential only 120 L vs Essential + garden 180 L)
- **Newsroom (`base_rate`)** → Fork Round 1 (Broad vs Narrow filter)
- **Print Shop (`contribution_margin`)** → Fork Day 1 (Print 25 vs Print 50 sheets)
- **Power Grid (`peak_vs_total`)** → Fork Hour 2 (Run 2 kW now vs Defer to backlog)

## What Remains Untested (Human Gates)

- Empirical A/B/C form difficulty equivalence with real students.
- Whether learners perceive the follow-up probes and rewind explanations as clear and helpful.
- Independent human educator review of item ambiguity and distractors beyond automated/agent review.
