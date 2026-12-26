# Aftermath · Item-Level Educational Validation Audit (57 Items)

> **Important:** Automated & independent programmatic arithmetic verification only. Does **not** substitute for independent human educator blind review ([BLIND_REVIEW.md](BLIND_REVIEW.md)). **Strict production freeze honored.**

Summary: **57 / 57 items mathematically exact · 0 answer-key errors · 0 numeric placeholder leaks · 53 PASS · 4 WARN (wording / surface-number reuse, zero math errors) · 0 FAIL.**

## First Salary (15 items — `src/content/salaryContent.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `sal-a-tot-1` | `equal_horizon_total` | A | `120` | 8×15 = 120 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-a-tot-2` | `equal_horizon_total` | A | `42` | 7×6 = 42 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-a-tim-1` | `timing_minimum` | A | `2` | 9−7 = 2 (before +12) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-a-tim-2` | `timing_minimum` | A | `8` | 40−32 = 8 (before +15) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-a-app-1` | `timing_minimum` | A (app) | `Plan Y (12 today, 12 after Thursday)` | 30−12 = 18 ≥ 10; X leaves 6 | OK | `r_constraint` | Valid | None | None | **PASS** | Valid constraint |
| `sal-b-tot-1` | `equal_horizon_total` | B | `108` | 12×9 = 108 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-b-tot-2` | `equal_horizon_total` | B | `48` | 6×8 = 48 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-b-tim-1` | `timing_minimum` | B | `3` | 16−13 = 3 (before +9) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-b-tim-2` | `timing_minimum` | B | `11` | 50−39 = 11 (before +20) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-b-app-1` | `timing_minimum` | B (app) | `Plan B (12 today, 12 after Thursday)` | 30−12 = 18 ≥ 10; A leaves 6 | OK | `r_constraint` | Valid | None | None | **WARN** | Shares 30/24/12/10 surface numbers with A |
| `sal-c-tot-1` | `equal_horizon_total` | C | `126` | 9×14 = 126 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-c-tot-2` | `equal_horizon_total` | C | `56` | 8×7 = 56 | OK | `r_mult` | Valid | None | None | **PASS** | Exact |
| `sal-c-tim-1` | `timing_minimum` | C | `4` | 18−14 = 4 (before +8) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-c-tim-2` | `timing_minimum` | C | `13` | 60−47 = 13 (before +18) | OK | `r_min` | Valid | None | None | **PASS** | Exact |
| `sal-c-app-1` | `timing_minimum` | C (app) | `12 today, 12 after Thursday` | 30−12 = 18 ≥ 10 | OK | `r_constraint` | Valid | None | None | **WARN** | Shares 30/24/12/10 numbers with A/B (delayed recall risk) |

## Campus Water (9 items — `additionalLabsContent.ts`, `additionalItems.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `wat-a-1` | `stock_flow` | A | `300` | min(350+120,400)−100 = 300 | OK | `r_cap` | Valid | None | None | **PASS** | Exact |
| `wat-a-2` | `stock_flow` | A | `140` | min(180+50,200)−60 = 140 | OK | `r_cap` | Valid | None | None | **PASS** | Exact |
| `wat-a-app-1` | `stock_flow` | A (app) | `0` | min(350+200,500)−min(300+200,500)=0 | OK | `r_cap` | Valid | None | None | **PASS** | Strong transfer |
| `wat-b-1` | `stock_flow` | B | `350` | min(440+110,500)−150 = 350 | OK | `r_cap` | Valid | Low | None | **WARN** | `"L battery buffer"` phrasing slightly awkward; math exact |
| `wat-b-2` | `stock_flow` | B | `75` | min(90+30,100)−25 = 75 | OK | `r_cap` | Valid | None | None | **PASS** | Exact |
| `wat-b-app-1` | `stock_flow` | B (app) | `Irrigate 100 L now` | Now: 600; Wait: 500 | OK | `r_cap` | Valid | None | None | **PASS** | Strong transfer |
| `wat-c-1` | `stock_flow` | C | `220` | min(260+90,300)−80 = 220 | OK | `r_cap` | Valid | None | None | **PASS** | Exact |
| `wat-c-2` | `stock_flow` | C | `260` | min(310+70,350)−90 = 260 | OK | `r_cap` | Valid | None | None | **PASS** | Exact |
| `wat-c-app-1` | `stock_flow` | C (app) | `Run laundry now` | Now: 100%; After: 80% | OK | `r_cap` | Valid | None | None | **PASS** | Strong cross-domain transfer |

## Newsroom (9 items — `additionalLabsContent.ts`, `additionalItems.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `new-a-1` | `base_rate` | A | `20` | 40/(40+160) = 20% | OK | `r_prec` | Valid | None | None | **PASS** | Exact |
| `new-a-2` | `base_rate` | A | `20` | 18/(18+72) = 20% | OK | `r_prec` | Valid | None | None | **PASS** | Exact |
| `new-a-app-1` | `base_rate` | A (app) | `Filter Y (50 faulty found)` | Y:50 vs X:40 per 100 | OK | `r_prec` | Valid | None | None | **PASS** | Strong transfer |
| `new-b-1` | `base_rate` | B | `25` | 30/(30+90) = 25% | OK | `r_prec` | Valid | None | None | **PASS** | Exact |
| `new-b-2` | `base_rate` | B | `20` | 36/(36+144) = 20% | OK | `r_prec` | Valid | None | None | **PASS** | Exact |
| `new-b-app-1` | `base_rate` | B (app) | `Queue 2 (30 false found)` | Q2:30 vs Q1:15 per 60 | OK | `r_prec` | Valid | None | None | **PASS** | Strong transfer |
| `new-c-1` | `base_rate` | C | `30` | 45/(45+105) = 30% | OK | `r_prec` | Valid | None | None | **PASS** | Exact |
| `new-c-2` | `base_rate` | C | `25` | 50/(50+150) = 25% | OK | `r_prec` | Valid | Low | None | **WARN** | Recall distractor rounds 83.33% → `83` (key `25` exact) |
| `new-c-app-1` | `base_rate` | C (app) | `Screen B (25 true cases)` | B:25 vs A:10 per 50 | OK | `r_prec` | Valid | None | None | **PASS** | Strong transfer |

## Print Shop / Business (9 items — `additionalLabsContent.ts`, `additionalItems.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `biz-a-1` | `contribution_margin` | A | `-100` | 15×120−20×70−500 = −100 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-a-2` | `contribution_margin` | A | `-150` | 20×25−30×15−200 = −150 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-a-app-1` | `contribution_margin` | A (app) | `Making 20 breaks even (₹0); making 30 loses ₹120` | 400−240−160=0; 400−360−160=−120 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-b-1` | `contribution_margin` | B | `100` | 24×50−30×30−200 = 100 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-b-2` | `contribution_margin` | B | `50` | 30×20−40×10−150 = 50 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-b-app-1` | `contribution_margin` | B (app) | `10` | 120/(30−18) = 10 cups | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-c-1` | `contribution_margin` | C | `0` | 10×40−15×20−100 = 0 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-c-2` | `contribution_margin` | C | `15` | 25×15−30×9−90 = 15 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |
| `biz-c-app-1` | `contribution_margin` | C (app) | `Baking 15 earns ₹100; baking 25 loses ₹200` | 750−450−200=100; 750−750−200=−200 | OK | `r_prof` | Valid | None | None | **PASS** | Exact |

## Power Grid / Energy (9 items — `additionalLabsContent.ts`, `additionalItems.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `eng-a-1` | `peak_vs_total` | A | `2` | max(0,12−10) = 2 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-a-2` | `peak_vs_total` | A | `2` | max(0,10−8) = 2 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-a-app-1` | `peak_vs_total` | A (app) | `Second 2 (base 3 Mbps)` | S2: 3+4=7 ≤ 10 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-b-1` | `peak_vs_total` | B | `3` | max(0,9−6) = 3 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-b-2` | `peak_vs_total` | B | `3` | max(0,15−12) = 3 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-b-app-1` | `peak_vs_total` | B (app) | `Hour 3 (base 1 kW)` | H3: 1+3=4 ≤ 5 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-c-1` | `peak_vs_total` | C | `15` | max(0,115−100) = 15 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-c-2` | `peak_vs_total` | C | `8` | max(0,48−40) = 8 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |
| `eng-c-app-1` | `peak_vs_total` | C (app) | `Minute 2 (base 6 pages/min)` | M2: 6+12=18 ≤ 20 | OK | `r_peak` | Valid | None | None | **PASS** | Exact |

## Isolated Practice / Probe / Retry Bank (6 items — `src/content/probeBank.ts`)
| ID | Concept | Form | Key | Independently Derived | Math | Reason | Distractors | Ambiguity | Leak | Verdict | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `prac-sal-eq-1` | `equal_horizon_total` | practice | `7200` | 6×1200 = 7200 | OK | `r_mult` | Valid | None | None | **PASS** | Isolated |
| `prac-sal-tim-1` | `timing_minimum` | practice | `800` | 5000−4200 = 800 | OK | `r_min` | Valid | None | None | **PASS** | Isolated |
| `prac-wat-1` | `stock_flow` | practice | `180` | min(210+80,250)−70 = 180 | OK | `r_cap` | Valid | None | None | **PASS** | Isolated |
| `prac-new-1` | `base_rate` | practice | `25` | 40/(40+120) = 25% | OK | `r_prec` | Valid | None | None | **PASS** | Isolated |
| `prac-biz-1` | `contribution_margin` | practice | `-20` | 14×20−20×10−100 = −20 | OK | `r_prof` | Valid | None | None | **PASS** | Isolated |
| `prac-eng-1` | `peak_vs_total` | practice | `2` | max(0,8−6) = 2 | OK | `r_peak` | Valid | None | None | **PASS** | Isolated |
