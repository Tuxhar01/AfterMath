# Aftermath — ConstructEd 2026 Judge-Facing Evidence Summary

- **Live Production App:** [https://aftermath-three.vercel.app](https://aftermath-three.vercel.app)
- **Guided Demo:** [https://aftermath-three.vercel.app/demo](https://aftermath-three.vercel.app/demo)
- **GitHub Repository:** [https://github.com/Tuxhar01/AfterMath](https://github.com/Tuxhar01/AfterMath)
- **Verified Production Commit:** `86fed9b832c3ade599c7902a680394515348347c`
- **Human Participant Status:** **`N = 0`** (pilot protocol, consent, and evaluation pipeline ready; zero fabricated human outcomes)

## 1. The Educational Problem

Students frequently pass surface-level quizzes by memorizing rules or guessing the right number while holding fragile mental models — for example, comparing one monthly instalment against an upfront price, checking an ending balance instead of the lowest point after a shock, ignoring tank overflow capacity, confusing precision with recall, mistaking revenue for profit, or checking total daily energy instead of peak hourly load.

## 2. How Aftermath Teaches Differently

Aftermath turns real-world decisions into reversible counterfactual experiments:
1. **Baseline** — Captures both the learner's answer, stated reasoning, and confidence before showing worked examples.
2. **Predict → Commit → Inspect** — Learners experience exact consequences computed by pure integer reducers across **5 labs × 4 difficulty levels (20 configurations)**.
3. **Single-Variable Rewind** — Learners fork one decision while keeping every other condition identical, exposing causal differences.
4. **Evidence-Based Diagnosis & Repair** — The diagnosis engine distinguishes arithmetic slips, concealed misconceptions (right answer / wrong reason), and uncertainty, requiring **2 corroborating independent errors** before confirming a misconception and routing learners to an isolated `practice` bank.
5. **Independent Transfer & Delayed Retention** — Scored forms `A`, `B`, and `C` remain strictly isolated from practice items; assisted retries never inflate independent scores.

## 3. Verified Engineering & Validation Evidence

| Verification Dimension | Measured Result | Evidence Source |
|---|---|---|
| Canonical reference parity | Exact match to `brief/golden.json` (`3070000`, `3370000`, `5470000` paise) | `node brief/check.mjs` |
| Mathematical & engine invariants | **`9,624` paths checked · `0` failures** across 5 labs × 4 levels | `scripts/run-synthetic-validation.mjs` |
| Assessment item-level audit | **`57/57` PASS · `0` WARN · `0` FAIL** (unique prompts, bank isolation, no leakage) | `evaluation/ITEM_LEVEL_AUDIT.md` |
| Synthetic learner validation | **`600` seeded sessions** (10 profiles × 20 lab-level combos × 3), **`24/24` checks PASS** | `evaluation/AUTOMATED_EVALUATION.md` |
| CSV export security | Formula injection neutralized (`6/6` payloads), signed numbers & `₹` preserved | `src/adapters/exports.test.ts` |
| Production Lighthouse (Desktop) | Home **`100 / 100 / 100 / 100`** (`LCP 0.5 s`, `TBT 0 ms`, `CLS 0.028`) | Phase 13C live audit |
| Production Lighthouse (Mobile) | Home **`91 / 100 / 100 / 100`** (`LCP 2.7 s`, `TBT 150 ms`, `CLS 0.001`) | Phase 13C live audit |
| Initial JS bundle size | **`173.35 KB` gzipped** (Three.js lazy-loaded outside landing bundle) | `npm run build` |
| Live API fallback | `GET → 405`, invalid `POST → 400`, disabled `POST → 200` authored fallback | `api/explain.ts` (`EXPLAIN_ENABLED=false`) |
| Offline-first & privacy | IndexedDB + Service Worker, zero tracking, zero external learner data egress | Production verification |

## 4. Honest Limitations

- Real human participant count is **`N = 0`**; synthetic validation verifies software correctness, **not** human learning gains.
- Empirical statistical equivalence of Forms A, B, and C has not yet been measured with students.
- Lighthouse scores are lab measurements; CrUX field data is unavailable for a low-traffic domain.
- External AI explanation service is disabled in production (`EXPLAIN_ENABLED=false`), returning deterministic authored analogies.

## 5. Reproducibility Commands

```bash
node brief/check.mjs
node scripts/audit-items.mjs
node scripts/run-synthetic-validation.mjs
node scripts/generate-phase15-charts.mjs
node scripts/evaluate-pilot.mjs evaluation/pilot-template.csv
```
