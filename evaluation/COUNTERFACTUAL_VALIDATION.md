# Aftermath — Counterfactual & Mathematical Validation

All five Aftermath simulations are implemented as pure, deterministic TypeScript reducers using **exact integer arithmetic** (integer paise for currency, integer litres for water, exact integer tenths of a story for Newsroom, integer sheets/kW for Print Shop and Power Grid) — eliminating floating-point rounding drift.

## Exhaustive & Randomized Verification Results (`9,624` Paths · `0` Failures)

| Lab | Engine Scope | Paths Verified | Invariants Checked | Failures |
|---|---|---:|---|---:|
| **First Salary** | All 12-month canonical paths (`3×2^7×3×2^3`) | `9,216` | `open_t = close_{t-1}`, `close = open + income + essentials + net + recurring`, `remaining_12 = 0`, safe integers, exact `brief/golden.json` parity (`3070000`, `3370000`, `5470000`) | `0` |
| **First Salary (4 levels)** | Seeded randomized paths across Observer, Explorer, Strategist, Architect | `200` | Level-specific opening balance, income, essentials, and horizon invariants | `0` |
| **Campus Water** | All binary paths across 4 levels | `52` | `overflow = max(0, open + inflow - capacity)`, `0 ≤ close ≤ capacity`, `unmet = requested - delivered` | `0` |
| **Newsroom** | All binary paths across 4 levels | `52` | Exact tenths integers, cumulative sums, `flaggedTotal = flaggedFalse + flaggedTrue`, `remainingFlaggedPct ≥ 0` | `0` |
| **Print Shop** | All binary paths across 4 levels | `52` | `sold = min(prints, demand)`, `waste = max(0, prints - demand)`, `missed = max(0, demand - prints)`, `profit = rev - var - fixed`, telescoping cumulative sum | `0` |
| **Power Grid** | All binary paths across 4 levels | `52` | `requested = base + job`, `delivered = min(requested, limit)`, `unmet = requested - delivered`, cumulative energy conservation | `0` |

## Single-Variable Rewind Isolation

- `forkSalaryPath(path, month, choiceIndex)` was tested across all `12/12` months of the canonical baseline path: in every case, **exactly one** month index changed, all other 11 months and external events stayed identical, and the original array remained immutable (`CF-SAL-ISOLATION: PASS`).
- Invalid choices (e.g. option index `99`) and out-of-horizon arrays (length `13`) are rejected by `validateSalaryPath` (`MATH-BOUND-NEG: PASS`).

## Level Differentiation Verification

All five labs define distinct engine parameters across `observer`, `explorer`, `strategist`, and `architect` in `src/domain/levelConfigs.ts` — including shorter focused horizons on Observer (`4` months for Salary, `2` steps for the four additional labs) and tighter buffers, base rates, margins, and demand ceilings up through Architect.

## Reproducibility

```bash
node brief/check.mjs
node scripts/run-synthetic-validation.mjs
```
