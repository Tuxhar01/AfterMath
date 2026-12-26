# Aftermath — Validation Limitations & Scientific Integrity

This document explicitly distinguishes what **has** been verified through automated engineering tests from what **has not** yet been tested with human learners.

## 1. Zero Real Human Participants (`N = 0`)

- No real student pilot has been conducted yet.
- All 600 sessions in Phase 15 are **synthetic software-validation runs** generated from deterministic behavioural profiles (`scripts/run-synthetic-validation.mjs`, seed `20261227`).
- Because real `N = 0`, we **do not** report:
  - Human baseline or transfer accuracy
  - Real learning gains or causal instructional effect
  - Human completion rates or time-on-task
  - Learner satisfaction, usability ratings, or testimonials
  - Empirical retention rates on delayed Form C

## 2. Automated Review vs. Independent Human Review

- All 57 authored items passed automated uniqueness, leakage, schema, and independent solver checks (`57/57 PASS`).
- Automated verification cannot replace an independent human educator checking cultural phrasing, reading level, distractor plausibility, or subtle ambiguity for specific student cohorts.

## 3. Empirical Form Equivalence Not Yet Established

- Forms A, B, and C are balanced by concept coverage and structural complexity by design.
- True statistical equivalence (comparable empirical difficulty and discrimination) requires real counterbalanced student responses.

## 4. Automated Timing & Interaction Metrics

- Playwright browser execution times and automated click counts verify functional reliability and responsiveness only. They are **not** evidence of human usability, comprehension, or cognitive load.

## 5. Field Performance vs. Lab Measurements

- Lighthouse scores (`Home Desktop 100/100/100/100`, `Home Mobile 91/100/100/100`) are **synthetic lab runs** on the deployed Vercel URL (`https://aftermath-three.vercel.app`).
- Real-user Chrome User Experience Report (**CrUX**) field data (including real INP) is unavailable due to low production traffic.

## 6. Optional AI Service Disabled in Production

- Production runs with `EXPLAIN_ENABLED=false` and returns deterministic authored analogies (`source: "authored"`) from `/api/explain` without external LLM calls or learner data egress. Live external LLM quality and latency are therefore not evaluated in this release.
