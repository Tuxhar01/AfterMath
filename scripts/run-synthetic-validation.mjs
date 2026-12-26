#!/usr/bin/env node
/**
 * Phase 15 — Fully Automated Synthetic Educational & Mathematical Validation
 *
 * Uses Vite's existing esbuild dependency to bundle and execute the REAL
 * Aftermath TypeScript domain engines, grading logic, diagnosis engine,
 * content banks, and CSV exporter locally — zero new runtime dependencies,
 * zero network calls to production, zero modifications to src/.
 *
 * IMPORTANT: All generated learner sessions are deterministic synthetic
 * software-validation data ("Synthetic simulation — not human participant data.").
 * Real human participant count remains N = 0.
 *
 * Usage: node scripts/run-synthetic-validation.mjs
 */

import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = resolve(ROOT, 'evidence/phase15/synthetic');
const TMP_DIR = resolve(ROOT, 'evidence/phase15/.tmp');
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(TMP_DIR, { recursive: true });

// ─── Seeded deterministic PRNG (Mulberry32) ─────────────────────────────────
const SEED = 20261227;
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Bundle real TS source modules with existing esbuild ─────────────────────
const entryPath = join(TMP_DIR, 'entry.ts');
const bundlePath = join(TMP_DIR, 'bundle.mjs');

writeFileSync(
  entryPath,
  `
export * from '../../../src/domain/salary';
export * from '../../../src/domain/labs';
export * from '../../../src/domain/levelConfigs';
export * from '../../../src/domain/levels';
export * from '../../../src/domain/grading';
export * from '../../../src/domain/diagnosis';
export * from '../../../src/content/index';
export * from '../../../src/content/probeBank';
export * from '../../../src/adapters/exports';
`,
  'utf8'
);

const require = createRequire(import.meta.url);
let esbuild;
try {
  esbuild = require('esbuild');
} catch {
  esbuild = require(require.resolve('esbuild', { paths: [resolve(ROOT, 'node_modules/vite')] }));
}

await esbuild.build({
  entryPoints: [entryPath],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundlePath,
  alias: { '@': resolve(ROOT, 'src') },
  logLevel: 'silent',
});

const app = await import(pathToFileURL(bundlePath).href);

// ─── Helpers ─────────────────────────────────────────────────────────────────
const LABS = ['salary', 'water', 'news', 'business', 'energy'];
const LEVELS = ['observer', 'explorer', 'strategist', 'architect'];
const CONCEPT_BY_LAB = {
  salary: [
    { id: 'equal_horizon_total', label: 'Equal-horizon total' },
    { id: 'timing_minimum', label: 'Timing of available resources' },
  ],
  water: [{ id: 'stock_flow', label: 'Stock and capacity overflow' }],
  news: [{ id: 'base_rate', label: 'Base rates and precision vs recall' }],
  business: [{ id: 'contribution_margin', label: 'Contribution margin and break-even' }],
  energy: [{ id: 'peak_vs_total', label: 'Peak demand vs total energy' }],
};

function mean(arr) {
  return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}
function median(arr) {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
function assertCheck(results, id, name, passed, detail = '') {
  results.push({ id, name, passed: Boolean(passed), detail });
}

// ─── 1. MATHEMATICAL & COUNTERFACTUAL VALIDATION ─────────────────────────────
const mathChecks = [];
let salaryPathsChecked = 0;
let salaryInvariantFailures = 0;
let salaryForkIsolationFailures = 0;

function enumSalary(idx, acc) {
  if (idx === app.SALARY_EVENTS.length) {
    const rows = app.runSalaryDetailed(acc);
    salaryPathsChecked++;
    let prevClose = app.SALARY_OPENING_PAISE;
    let runningMin = app.SALARY_OPENING_PAISE;
    for (const r of rows) {
      const expectedClose = r.open + r.income + r.essentials + r.net + r.recurring;
      runningMin = Math.min(runningMin, expectedClose);
      if (
        r.open !== prevClose ||
        r.close !== expectedClose ||
        r.cumulativeMinBalance !== runningMin ||
        !Number.isSafeInteger(r.close) ||
        !Number.isSafeInteger(r.remaining)
      ) {
        salaryInvariantFailures++;
      }
      prevClose = r.close;
    }
    if (rows[rows.length - 1].remaining !== 0) salaryInvariantFailures++;
    return;
  }
  const ev = app.SALARY_EVENTS[idx];
  for (let k = 0; k < ev.options.length; k++) {
    acc.push(k);
    enumSalary(idx + 1, acc);
    acc.pop();
  }
}
enumSalary(0, []);

assertCheck(
  mathChecks,
  'MATH-SAL-ALL',
  'All 9,216 Salary paths preserve integer paise & cash-flow identity',
  salaryPathsChecked === 9216 && salaryInvariantFailures === 0,
  `${salaryPathsChecked} paths checked, ${salaryInvariantFailures} invariant failures`
);

// Verify golden.json parity
const goldenPath = resolve(ROOT, 'brief/golden.json');
let goldenOk = false;
let goldenDetail = 'golden.json not found';
if (existsSync(goldenPath)) {
  const golden = JSON.parse(readFileSync(goldenPath, 'utf8'));
  const baseRows = app.runSalary(app.SALARY_BASELINE_PATH);
  const altRows = app.forkSalary(app.SALARY_BASELINE_PATH, 1, 1);
  const keepRows = app.forkSalary(app.SALARY_BASELINE_PATH, 1, 2);
  const baseEnd = baseRows[11].close;
  const altEnd = altRows[11].close;
  const keepEnd = keepRows[11].close;
  const gBase = golden.baseline?.[11]?.close ?? 3070000;
  const gAlt = golden.alt_outright?.[11]?.close ?? golden.outright?.[11]?.close ?? 3370000;
  const gKeep = golden.alt_keep?.[11]?.close ?? golden.keep?.[11]?.close ?? 5470000;
  goldenOk = baseEnd === gBase && altEnd === gAlt && keepEnd === gKeep;
  goldenDetail = `baseline=${baseEnd}, outright=${altEnd}, keep=${keepEnd}`;
}
assertCheck(mathChecks, 'MATH-SAL-GOLDEN', 'Canonical Explorer salary matches brief/golden.json', goldenOk, goldenDetail);

// Verify single-variable fork isolation across Salary
for (let m = 1; m <= 12; m++) {
  const base = app.SALARY_BASELINE_PATH;
  const ev = app.SALARY_EVENTS[m - 1];
  const altChoice = (base[m - 1] + 1) % ev.options.length;
  const forked = app.forkSalaryPath(base, m, altChoice);
  let diffs = 0;
  for (let i = 0; i < base.length; i++) {
    if (base[i] !== forked[i]) diffs++;
  }
  if (diffs !== 1 || forked[m - 1] !== altChoice) salaryForkIsolationFailures++;
}
assertCheck(
  mathChecks,
  'CF-SAL-ISOLATION',
  'Single-variable Salary fork changes exactly one month (12/12 months)',
  salaryForkIsolationFailures === 0,
  `${12 - salaryForkIsolationFailures}/12 isolated`
);

// Enumerate all binary paths for Water, News, Business, Energy across all 4 levels
function enumBinary(len) {
  const out = [];
  for (let mask = 0; mask < 1 << len; mask++) {
    const p = [];
    for (let i = 0; i < len; i++) p.push((mask >> i) & 1);
    out.push(p);
  }
  return out;
}

const labMathSummary = {
  salary: { paths: salaryPathsChecked, levels: 4, failures: salaryInvariantFailures },
  water: { paths: 0, levels: 4, failures: 0 },
  news: { paths: 0, levels: 4, failures: 0 },
  business: { paths: 0, levels: 4, failures: 0 },
  energy: { paths: 0, levels: 4, failures: 0 },
};

// Also check all 4 Salary level configs with 200 seeded random paths
const mathRng = createRng(SEED + 101);
let salaryLevelFailures = 0;
let salaryLevelPaths = 0;
for (const level of LEVELS) {
  const cfg = app.SALARY_LEVEL_CONFIG[level];
  for (let n = 0; n < 50; n++) {
    const path = [];
    for (let m = 0; m < cfg.horizon; m++) {
      path.push(Math.floor(mathRng() * app.SALARY_EVENTS[m].options.length));
    }
    const rows = app.runSalaryForLevel(path, level);
    salaryLevelPaths++;
    let prev = cfg.openingPaise;
    for (const r of rows) {
      const exp = r.open + cfg.incomePaise + cfg.essentialsPaise + r.net + r.recurring;
      if (r.open !== prev || r.close !== exp || !Number.isSafeInteger(r.close)) salaryLevelFailures++;
      prev = r.close;
    }
  }
}
labMathSummary.salary.paths += salaryLevelPaths;
labMathSummary.salary.failures += salaryLevelFailures;
assertCheck(
  mathChecks,
  'MATH-SAL-LEVELS',
  'All 4 Salary levels pass 200 seeded randomized path invariants',
  salaryLevelFailures === 0,
  `${salaryLevelPaths} level paths, ${salaryLevelFailures} failures`
);

// Water (all paths × 4 levels)
for (const level of LEVELS) {
  const cfg = app.WATER_LEVEL_CONFIG[level];
  const paths = enumBinary(cfg.horizon);
  for (const p of paths) {
    const rows = app.runWaterForLevel(p, level);
    labMathSummary.water.paths++;
    let prev = cfg.openingL;
    for (const r of rows) {
      const raw = r.openL + r.inflowL;
      const expOv = Math.max(0, raw - cfg.capacityL);
      const expAvail = raw - expOv;
      const expDel = Math.min(r.requestedL, expAvail);
      const expClose = expAvail - expDel;
      if (
        r.openL !== prev ||
        r.overflowL !== expOv ||
        r.availableL !== expAvail ||
        r.deliveredL !== expDel ||
        r.unmetL !== r.requestedL - expDel ||
        r.closeL !== expClose ||
        r.closeL < 0 ||
        r.closeL > cfg.capacityL
      ) {
        labMathSummary.water.failures++;
      }
      prev = r.closeL;
    }
  }
}
assertCheck(
  mathChecks,
  'MATH-WAT-ALL',
  'Water stock-flow & overflow conservation across all 4 levels',
  labMathSummary.water.failures === 0,
  `${labMathSummary.water.paths} paths, ${labMathSummary.water.failures} failures`
);

// News (all paths × 4 levels)
for (const level of LEVELS) {
  const cfg = app.NEWS_LEVEL_CONFIG[level];
  const paths = enumBinary(cfg.horizon);
  for (const p of paths) {
    const rows = app.runNewsForLevel(p, level);
    labMathSummary.news.paths++;
    let cumF = 0;
    let cumT = 0;
    let rem = 100;
    for (const r of rows) {
      cumF += r.falseFoundTenths;
      cumT += r.trueReviewedTenths;
      rem -= r.inspectedPct;
      if (
        !Number.isSafeInteger(r.falseFoundTenths) ||
        !Number.isSafeInteger(r.trueReviewedTenths) ||
        r.cumulativeFalseFoundTenths !== cumF ||
        r.cumulativeTrueReviewedTenths !== cumT ||
        r.remainingFlaggedPct !== rem ||
        r.remainingFlaggedPct < 0 ||
        r.flaggedTotal !== r.flaggedFalse + r.flaggedTrue
      ) {
        labMathSummary.news.failures++;
      }
    }
  }
}
assertCheck(
  mathChecks,
  'MATH-NEWS-ALL',
  'News exact-tenths base-rate & non-overlap invariants across all 4 levels',
  labMathSummary.news.failures === 0,
  `${labMathSummary.news.paths} paths, ${labMathSummary.news.failures} failures`
);

// Business (all paths × 4 levels)
for (const level of LEVELS) {
  const cfg = app.BUSINESS_LEVEL_CONFIG[level];
  const paths = enumBinary(cfg.horizon);
  for (const p of paths) {
    const rows = app.runBusinessForLevel(p, level);
    labMathSummary.business.paths++;
    let cumProfit = 0;
    for (const r of rows) {
      const sold = Math.min(r.prints, r.demand);
      const waste = Math.max(0, r.prints - r.demand);
      const missed = Math.max(0, r.demand - r.prints);
      const rev = sold * cfg.priceINR * 100;
      const vc = r.prints * cfg.varCostINR * 100;
      const fc = cfg.fixedCostINR * 100;
      const prof = rev - vc - fc;
      cumProfit += prof;
      if (
        r.sold !== sold ||
        r.waste !== waste ||
        r.missedSales !== missed ||
        r.revenuePaise !== rev ||
        r.variableCostPaise !== vc ||
        r.fixedCostPaise !== fc ||
        r.profitPaise !== prof ||
        r.cumulativeProfitPaise !== cumProfit
      ) {
        labMathSummary.business.failures++;
      }
    }
  }
}
assertCheck(
  mathChecks,
  'MATH-BIZ-ALL',
  'Business contribution margin, waste & profit telescoping across all 4 levels',
  labMathSummary.business.failures === 0,
  `${labMathSummary.business.paths} paths, ${labMathSummary.business.failures} failures`
);

// Energy (all paths × 4 levels)
for (const level of LEVELS) {
  const cfg = app.ENERGY_LEVEL_CONFIG[level];
  const paths = enumBinary(cfg.horizon);
  for (const p of paths) {
    const rows = app.runEnergyForLevel(p, level);
    labMathSummary.energy.paths++;
    let cReq = 0, cDel = 0, cUnmet = 0, cDef = 0;
    for (const r of rows) {
      const req = r.baseKw + r.jobKw;
      const del = Math.min(req, cfg.limitKw);
      const unmet = req - del;
      cReq += req;
      cDel += del;
      cUnmet += unmet;
      cDef += r.deferredCount;
      if (
        r.requestedKw !== req ||
        r.deliveredKw !== del ||
        r.unmetKw !== unmet ||
        r.cumulativeRequestedKwh !== cReq ||
        r.cumulativeDeliveredKwh !== cDel ||
        r.cumulativeUnmetKwh !== cUnmet ||
        r.cumulativeDeferred !== cDef
      ) {
        labMathSummary.energy.failures++;
      }
    }
  }
}
assertCheck(
  mathChecks,
  'MATH-ENG-ALL',
  'Energy peak-vs-total conservation & unmet load across all 4 levels',
  labMathSummary.energy.failures === 0,
  `${labMathSummary.energy.paths} paths, ${labMathSummary.energy.failures} failures`
);

// Boundary / negative controls for Salary validation
let badChoiceRejected = false;
let badHorizonRejected = false;
try { app.validateSalaryPath([99]); } catch { badChoiceRejected = true; }
try { app.validateSalaryPath(new Array(13).fill(0)); } catch { badHorizonRejected = true; }
assertCheck(mathChecks, 'MATH-BOUND-NEG', 'Invalid choice & horizon rejected by Salary validator', badChoiceRejected && badHorizonRejected);

// ─── 2. EDUCATIONAL LOGIC & INTEGRITY VALIDATION (Expected vs Actual) ────────
const eduChecks = [];
const allItems = LABS.flatMap((l) => app.getLabPackage(l).items);
const practiceItems = [...app.PRACTICE_RETRY_ITEMS];

// Bank isolation (IDs & normalized prompts)
const scoredIds = new Set(allItems.map((i) => i.id));
const practiceIds = new Set(practiceItems.map((i) => i.id));
const idOverlap = [...practiceIds].filter((id) => scoredIds.has(id));
const normPrompt = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const scoredPrompts = new Set(allItems.map((i) => normPrompt(i.prompt)));
const promptOverlap = practiceItems.filter((i) => scoredPrompts.has(normPrompt(i.prompt)));
assertCheck(
  eduChecks,
  'EDU-BANK-ISOLATION',
  'Practice/retry bank shares zero IDs or prompts with scored A/B/C banks',
  idOverlap.length === 0 && promptOverlap.length === 0,
  `idOverlap=${idOverlap.length}, promptOverlap=${promptOverlap.length}`
);

// A/B/C uniqueness across all scored items
const duplicateScoredPrompts = allItems.length - scoredPrompts.size;
assertCheck(
  eduChecks,
  'EDU-ABC-UNIQUE',
  'All 51 scored A/B/C items have unique prompts',
  duplicateScoredPrompts === 0,
  `scored=${allItems.length}, uniquePrompts=${scoredPrompts.size}`
);

// Form coverage check (every lab has >= 2 items per concept per form)
let coverageFailures = 0;
for (const lab of LABS) {
  for (const form of ['A', 'B', 'C']) {
    const items = app.getItemsForForm(lab, form, false);
    for (const c of CONCEPT_BY_LAB[lab]) {
      const cnt = items.filter((i) => i.concept === c.id).length;
      if (cnt < 2) coverageFailures++;
    }
  }
}
assertCheck(eduChecks, 'EDU-FORM-COVERAGE', 'Every lab has >=2 non-applied items per concept in A, B, and C', coverageFailures === 0, `failures=${coverageFailures}`);

// Independent misconception confirmation test (negative & positive controls)
const salA = app.getItemsForForm('salary', 'A', false).filter((i) => i.concept === 'equal_horizon_total');
const salB = app.getItemsForForm('salary', 'B', false).filter((i) => i.concept === 'equal_horizon_total');
const wrongReasonKey = (item) => Object.keys(item.reasons).find((k) => k !== item.correctReason);
const wrongOptKey = (item) => item.options.find((o) => o !== item.key);

// Helper to create AttemptRecord
function makeAttempt({ id, runId = 'r1', lab, item, stage, answer, rationaleId, unsure = false, confidence = 2, assisted = false }) {
  const g = app.gradeAttempt(item, answer, rationaleId, unsure);
  return {
    id,
    runId,
    lab,
    itemId: item.id,
    form: item.form,
    stage,
    concept: item.concept,
    answer,
    rationaleId,
    confidence,
    unsure,
    assisted,
    timestamp: new Date().toISOString(),
    correctAnswer: g.correctAnswer,
    correctRationale: g.correctRationale,
    score: g.score,
    misconceptionCode: g.misconceptionCode,
  };
}

// Negative control 1: single error MUST NOT confirm misconception
const singleErr = [
  makeAttempt({ id: 'a1', lab: 'salary', item: salA[0], stage: 'baseline', answer: wrongOptKey(salA[0]), rationaleId: wrongReasonKey(salA[0]), confidence: 3 }),
];
const trailSingle = app.buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', singleErr);
assertCheck(eduChecks, 'EDU-MISC-NO-FP-SINGLE', 'Single independent error does NOT confirm misconception', trailSingle.status === 'needs_more_evidence', `status=${trailSingle.status}`);

// Positive control: 2 corroborating independent errors with SAME misconception code DO confirm
const reasonCode = salA[0].misconceptionByReason[wrongReasonKey(salA[0])];
const matchingReasonB = Object.entries(salA[1].misconceptionByReason).find(([, c]) => c === reasonCode)?.[0] ?? wrongReasonKey(salA[1]);
const twoErrs = [
  makeAttempt({ id: 'a1', lab: 'salary', item: salA[0], stage: 'baseline', answer: wrongOptKey(salA[0]), rationaleId: wrongReasonKey(salA[0]), confidence: 3 }),
  makeAttempt({ id: 'a2', lab: 'salary', item: salA[1], stage: 'baseline', answer: wrongOptKey(salA[1]), rationaleId: matchingReasonB, confidence: 3 }),
];
const trailTwo = app.buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', twoErrs);
assertCheck(eduChecks, 'EDU-MISC-CONFIRM-TWO', 'Two corroborating independent errors confirm misconception', trailTwo.status === 'confirmed_misconception', `status=${trailTwo.status}`);

// Correct answer + wrong reason -> concealed misconception / needsProbe
const gRawr = app.gradeAttempt(salA[0], salA[0].key, wrongReasonKey(salA[0]), false);
assertCheck(
  eduChecks,
  'EDU-RAWR-PROBE',
  'Correct answer + wrong reason scores 0 and triggers probe',
  gRawr.score === 0 && gRawr.correctAnswer === true && gRawr.correctRationale === false && gRawr.needsProbe === true
);

// Wrong answer + correct reason -> arithmetic_slip, NOT conceptual misconception
const gArith = app.gradeAttempt(salA[0], wrongOptKey(salA[0]), salA[0].correctReason, false);
assertCheck(
  eduChecks,
  'EDU-ARITH-SLIP',
  'Wrong answer + correct reason classifies as arithmetic_slip without probe',
  gArith.score === 0 && gArith.misconceptionCode === 'arithmetic_slip' && gArith.needsProbe === false
);

// Assisted retry passing MUST NOT inflate independent transfer score or paired gain
const assistedOnly = [
  makeAttempt({ id: 'p1', lab: 'salary', item: salA[0], stage: 'baseline', answer: wrongOptKey(salA[0]), rationaleId: wrongReasonKey(salA[0]) }),
  makeAttempt({ id: 'r1', lab: 'salary', item: practiceItems[0], stage: 'retry', answer: practiceItems[0].key, rationaleId: practiceItems[0].correctReason, assisted: true }),
];
const trailAssisted = app.buildReasoningTrail('salary', 'equal_horizon_total', 'Equal-horizon total', assistedOnly);
assertCheck(
  eduChecks,
  'EDU-ASSISTED-EXCL',
  'Assisted retry success does NOT count as independent transfer mastery',
  trailAssisted.assistedRetrySucceeded === true && trailAssisted.independentTransferSucceeded === null && trailAssisted.status !== 'demonstrated'
);

// Missing responses withhold paired gain (returns null)
const missingPre = [makeAttempt({ id: 'm1', lab: 'salary', item: salA[0], stage: 'baseline', answer: salA[0].key, rationaleId: salA[0].correctReason })];
const completePost = salB.map((it, idx) => makeAttempt({ id: `t${idx}`, lab: 'salary', item: it, stage: 'transfer', answer: it.key, rationaleId: it.correctReason }));
assertCheck(
  eduChecks,
  'EDU-MISSING-WITHHELD',
  'Incomplete baseline withholds paired gain (null, not 0)',
  app.computePairedGainPoints(missingPre, completePost, 2) === null
);

// Answer leakage check: no item's exact worked solution appears in its own prompt
const leakageHits = [...allItems, ...practiceItems].filter((it) => it.prompt.includes(it.worked));
assertCheck(eduChecks, 'EDU-NO-LEAKAGE', 'Zero items contain worked explanation inside prompt', leakageHits.length === 0, `hits=${leakageHits.length}`);

// ─── 3. 600 SEEDED SYNTHETIC LEARNER SESSIONS (5 labs × 4 levels × 10 profiles × 3) ───
const PROFILES = [
  'correct_conceptual',
  'right_answer_wrong_reason',
  'persistent_misconception',
  'overconfident_incorrect',
  'underconfident_correct',
  'random_guessing',
  'improves_after_repair',
  'repeated_identical_mistake',
  'incomplete_abandoned',
  'consistently_high',
];

const simRng = createRng(SEED);
const sessions = [];
const csvRows = [];
const profileStats = {};
for (const p of PROFILES) {
  profileStats[p] = {
    count: 0,
    pairedCount: 0,
    missingCount: 0,
    delayedCount: 0,
    highConfErrPre: 0,
    highConfErrPost: 0,
    rawrCount: 0,
    confirmedMisconceptions: 0,
    failedTransferAfterRepair: 0,
    gains: [],
    prePcts: [],
    postPcts: [],
    delayedPcts: [],
  };
}

let sessionSeq = 0;
for (const lab of LABS) {
  const formA = app.getItemsForForm(lab, 'A', false);
  const formB = app.getItemsForForm(lab, 'B', false);
  const formC = app.getItemsForForm(lab, 'C', false);
  const labPractice = practiceItems.filter((i) => i.lab === lab);
  const totalBaseline = Math.min(formA.length, formB.length, formC.length);

  for (const level of LEVELS) {
    for (const profile of PROFILES) {
      for (let rep = 0; rep < 3; rep++) {
        sessionSeq++;
        const pid = `SYN-${String(sessionSeq).padStart(4, '0')}`;
        const runId = `run-${pid}`;
        const attempts = [];
        let highConfPre = 0;
        let highConfPost = 0;
        let rawrTotal = 0;
        let assistedPassed = false;
        let incomplete = profile === 'incomplete_abandoned';

        // Pick answer/reason based on deterministic profile
        const respond = (item, stage, idx) => {
          const wOpt = item.options.find((o) => o !== item.key) ?? item.options[0];
          const wReasons = Object.keys(item.reasons).filter((k) => k !== item.correctReason);
          const firstWrongReason = wReasons[0];
          // Choose consistent wrong reason if available for misconception profiles
          const pickConsistent = () => firstWrongReason;

          switch (profile) {
            case 'correct_conceptual':
            case 'consistently_high':
              return { answer: item.key, rationaleId: item.correctReason, confidence: 3, unsure: false };
            case 'underconfident_correct':
              return { answer: item.key, rationaleId: item.correctReason, confidence: 1, unsure: false };
            case 'right_answer_wrong_reason':
              return { answer: item.key, rationaleId: pickConsistent(), confidence: 2, unsure: false };
            case 'persistent_misconception':
            case 'repeated_identical_mistake':
              return { answer: wOpt, rationaleId: pickConsistent(), confidence: 2, unsure: false };
            case 'overconfident_incorrect':
              return { answer: wOpt, rationaleId: pickConsistent(), confidence: 3, unsure: false };
            case 'improves_after_repair':
              if (stage === 'baseline') return { answer: wOpt, rationaleId: pickConsistent(), confidence: 2, unsure: false };
              return { answer: item.key, rationaleId: item.correctReason, confidence: 2, unsure: false };
            case 'random_guessing': {
              const allR = Object.keys(item.reasons);
              const opt = item.options[Math.floor(simRng() * item.options.length)];
              const r = allR[Math.floor(simRng() * allR.length)];
              const c = 1 + Math.floor(simRng() * 3);
              return { answer: opt, rationaleId: r, confidence: c, unsure: false };
            }
            case 'incomplete_abandoned':
              if (stage === 'transfer' || (stage === 'baseline' && idx > 0)) return null;
              return { answer: item.key, rationaleId: item.correctReason, confidence: 2, unsure: false };
            default:
              return { answer: item.key, rationaleId: item.correctReason, confidence: 2, unsure: false };
          }
        };

        // Baseline (Form A)
        const preAttempts = [];
        for (let i = 0; i < totalBaseline; i++) {
          const item = formA[i];
          const resp = respond(item, 'baseline', i);
          if (!resp) continue;
          const att = makeAttempt({ id: `${pid}-pre-${i}`, runId, lab, item, stage: 'baseline', ...resp });
          attempts.push(att);
          preAttempts.push(att);
          if (att.confidence === 3 && att.score === 0) highConfPre++;
          if (att.correctAnswer && !att.correctRationale) rawrTotal++;
        }

        // Assisted retry (practice bank)
        if (!incomplete && labPractice.length > 0 && ['improves_after_repair', 'repeated_identical_mistake', 'persistent_misconception'].includes(profile)) {
          const pItem = labPractice[0];
          const pResp =
            profile === 'improves_after_repair'
              ? { answer: pItem.key, rationaleId: pItem.correctReason, confidence: 2, unsure: false }
              : { answer: pItem.options.find((o) => o !== pItem.key), rationaleId: Object.keys(pItem.reasons).find((k) => k !== pItem.correctReason), confidence: 2, unsure: false };
          const pAtt = makeAttempt({ id: `${pid}-ret-0`, runId, lab, item: pItem, stage: 'retry', assisted: true, ...pResp });
          attempts.push(pAtt);
          if (pAtt.score === 1) assistedPassed = true;
        }

        // Transfer (Form B)
        const postAttempts = [];
        for (let i = 0; i < totalBaseline; i++) {
          const item = formB[i];
          const resp = respond(item, 'transfer', i);
          if (!resp) continue;
          const att = makeAttempt({ id: `${pid}-post-${i}`, runId, lab, item, stage: 'transfer', ...resp });
          attempts.push(att);
          postAttempts.push(att);
          if (att.confidence === 3 && att.score === 0) highConfPost++;
          if (att.correctAnswer && !att.correctRationale) rawrTotal++;
        }

        // Delayed retention (Form C) for half of completed profiles
        const delAttempts = [];
        const takeDelayed = !incomplete && (profile === 'consistently_high' || profile === 'improves_after_repair' || profile === 'persistent_misconception');
        if (takeDelayed) {
          for (let i = 0; i < totalBaseline; i++) {
            const item = formC[i];
            const resp = respond(item, 'delayed', i);
            if (!resp) continue;
            delAttempts.push(makeAttempt({ id: `${pid}-del-${i}`, runId, lab, item, stage: 'delayed', ...resp }));
          }
        }

        // Reasoning trail & concept diagnosis
        let sessionConfirmedMisc = 0;
        let sessionFailedAfterRepair = 0;
        for (const c of CONCEPT_BY_LAB[lab]) {
          const tr = app.buildReasoningTrail(lab, c.id, c.label, attempts, 2);
          if (tr.status === 'confirmed_misconception') sessionConfirmedMisc++;
          if (tr.failedTransferAfterAssistedRetry) sessionFailedAfterRepair++;
        }

        const pairedGain = app.computePairedGainPoints(preAttempts, postAttempts, totalBaseline);
        const preCorrect = preAttempts.length === totalBaseline ? preAttempts.reduce((s, a) => s + a.score, 0) : '';
        const postCorrect = postAttempts.length === totalBaseline ? postAttempts.reduce((s, a) => s + a.score, 0) : '';
        const delCorrect = delAttempts.length === totalBaseline ? delAttempts.reduce((s, a) => s + a.score, 0) : '';

        const st = profileStats[profile];
        st.count++;
        st.highConfErrPre += highConfPre;
        st.highConfErrPost += highConfPost;
        st.rawrCount += rawrTotal;
        st.confirmedMisconceptions += sessionConfirmedMisc;
        st.failedTransferAfterRepair += sessionFailedAfterRepair;

        if (pairedGain === null) {
          st.missingCount++;
        } else {
          st.pairedCount++;
          st.gains.push(pairedGain);
          st.prePcts.push((preCorrect / totalBaseline) * 100);
          st.postPcts.push((postCorrect / totalBaseline) * 100);
        }
        if (delCorrect !== '') {
          st.delayedCount++;
          st.delayedPcts.push((delCorrect / totalBaseline) * 100);
        }

        const transferAfterRepairFlag =
          assistedPassed && postCorrect !== ''
            ? postCorrect === totalBaseline
              ? 'true'
              : 'false'
            : '';

        sessions.push({
          participant_code: pid,
          synthetic: true,
          lab,
          level,
          profile,
          eligible_items: totalBaseline,
          pre_correct_of_4: preCorrect,
          post_correct_of_4: postCorrect,
          delayed_correct_of_4: delCorrect,
          paired_gain_pts: pairedGain,
          high_conf_err_pre: highConfPre,
          high_conf_err_post: highConfPost,
          rawr_count: rawrTotal,
          confirmed_misconceptions: sessionConfirmedMisc,
          failed_transfer_after_repair: sessionFailedAfterRepair,
        });

        csvRows.push([
          pid,
          totalBaseline,
          preCorrect,
          postCorrect,
          delCorrect,
          incomplete ? 'false' : 'true',
          incomplete ? 'abandoned_before_transfer' : '',
          highConfPre,
          highConfPost,
          rawrTotal,
          transferAfterRepairFlag,
          lab,
          level,
          profile,
        ]);
      }
    }
  }
}

const csvHeaders = [
  'participant_code',
  'eligible_items',
  'pre_correct_of_4',
  'post_correct_of_4',
  'delayed_correct_of_4',
  'completed_unaided',
  'missing_reason',
  'high_confidence_errors_pre',
  'high_confidence_errors_post',
  'right_answer_wrong_reason',
  'transfer_after_repair',
  'lab',
  'level',
  'synthetic_profile',
];
const syntheticCsvPath = join(OUT_DIR, 'synthetic-pilot.csv');
writeFileSync(syntheticCsvPath, app.formatCSV(csvHeaders, csvRows), 'utf8');

// ─── 4. EVALUATOR PIPELINE & ADVERSARIAL CSV CHECKS ──────────────────────────
const evalChecks = [];

const runEvalJson = (filePath) => {
  const stdout = execFileSync(process.execPath, [resolve(ROOT, 'scripts/evaluate-pilot.mjs'), filePath, '--json'], {
    encoding: 'utf8',
  });
  return JSON.parse(stdout);
};

// 4a. Verify 600-session synthetic CSV ingestion matches independent calculation
const evalMain = runEvalJson(syntheticCsvPath);
const pairedSessions = sessions.filter((s) => s.paired_gain_pts !== null);
const indepMeanGain = Number(mean(pairedSessions.map((s) => s.paired_gain_pts)).toFixed(2));
const indepMedianGain = Number(median(pairedSessions.map((s) => s.paired_gain_pts)).toFixed(2));
assertCheck(
  evalChecks,
  'EVAL-600-INGEST',
  'Evaluator matches independent calculation on 600 synthetic sessions',
  evalMain.nStarted === 600 &&
    evalMain.nPaired === pairedSessions.length &&
    evalMain.nMissing === 600 - pairedSessions.length &&
    evalMain.meanPairedGainPts === indepMeanGain &&
    evalMain.medianPairedGainPts === indepMedianGain,
  `nStarted=${evalMain.nStarted}, nPaired=${evalMain.nPaired}, meanGain=${evalMain.meanPairedGainPts} (exp ${indepMeanGain}), median=${evalMain.medianPairedGainPts} (exp ${indepMedianGain})`
);

// 4b. Empty real pilot template MUST report N=0 & null outcomes
const evalEmpty = runEvalJson(resolve(ROOT, 'evaluation/pilot-template.csv'));
assertCheck(
  evalChecks,
  'EVAL-EMPTY-N0',
  'Real pilot-template.csv reports N=0 and withholds all outcome metrics',
  evalEmpty.nStarted === 0 && evalEmpty.meanPairedGainPts === null && evalEmpty.completionRatePct === null,
  `nStarted=${evalEmpty.nStarted}, meanGain=${evalEmpty.meanPairedGainPts}`
);

// 4c. Duplicate IDs excluded
const dupPath = join(TMP_DIR, 'dup.csv');
writeFileSync(
  dupPath,
  [
    'participant_code,eligible_items,pre_correct_of_4,post_correct_of_4,completed_unaided',
    'P-01,4,2,3,true',
    'P-01,4,1,4,true',
    'P-02,4,2,4,true',
  ].join('\n'),
  'utf8'
);
const evalDup = runEvalJson(dupPath);
assertCheck(
  evalChecks,
  'EVAL-DUP-EXCL',
  'Duplicate participant IDs are flagged and excluded from pairing',
  evalDup.duplicateIds.includes('P-01') && evalDup.nPaired === 2,
  `duplicates=${evalDup.duplicateIds.join(',')}, nPaired=${evalDup.nPaired}`
);

// 4d. Out-of-range / malformed values excluded
const badPath = join(TMP_DIR, 'bad.csv');
writeFileSync(
  badPath,
  [
    'participant_code,eligible_items,pre_correct_of_4,post_correct_of_4,completed_unaided',
    'P-10,4,99,2,true',
    'P-11,4,-1,3,true',
    'P-12,4,2,3,true',
  ].join('\n'),
  'utf8'
);
const evalBad = runEvalJson(badPath);
assertCheck(
  evalChecks,
  'EVAL-MALFORMED-EXCL',
  'Out-of-range scores excluded from paired gain and counted in nMissing',
  evalBad.invalidRows.length === 2 && evalBad.nPaired === 1,
  `invalid=${evalBad.invalidRows.join(',')}, nPaired=${evalBad.nPaired}`
);

// 4e. CSV Formula injection neutralization check
const payloads = ['=CMD|calc!A0', '+SUM(1,2)', '@malicious', '  =1+1', '\t=2+2', '-1+2'];
const safeOutputs = payloads.map((p) => app.sanitizeCsvCell(p));
const negPreserved = app.sanitizeCsvCell('-4200') === '-4200' && app.sanitizeCsvCell('-42.5') === '-42.5';
const inrPreserved = app.sanitizeCsvCell('₹30,700') === '₹30,700';
assertCheck(
  evalChecks,
  'EVAL-CSV-INJECTION',
  'Spreadsheet formula injection neutralized while preserving signed numbers & ₹',
  safeOutputs.every((s) => s.startsWith("'")) && negPreserved && inrPreserved,
  `neutralized=${safeOutputs.length}/${payloads.length}, negPreserved=${negPreserved}, inrPreserved=${inrPreserved}`
);

// ─── 5. Save structured validation report ────────────────────────────────────
const profileSummary = PROFILES.map((p) => {
  const st = profileStats[p];
  return {
    profile: p,
    count: st.count,
    pairedCount: st.pairedCount,
    missingCount: st.missingCount,
    delayedCount: st.delayedCount,
    meanPrePct: st.prePcts.length ? Number(mean(st.prePcts).toFixed(1)) : null,
    meanPostPct: st.postPcts.length ? Number(mean(st.postPcts).toFixed(1)) : null,
    meanGainPts: st.gains.length ? Number(mean(st.gains).toFixed(1)) : null,
    meanDelayedPct: st.delayedPcts.length ? Number(mean(st.delayedPcts).toFixed(1)) : null,
    highConfErrPre: st.highConfErrPre,
    highConfErrPost: st.highConfErrPost,
    rawrCount: st.rawrCount,
    confirmedMisconceptions: st.confirmedMisconceptions,
    failedTransferAfterRepair: st.failedTransferAfterRepair,
  };
});

const report = {
  notice: 'Synthetic simulation — not human participant data.',
  humanParticipantsN: 0,
  seed: SEED,
  generatedAt: new Date().toISOString(),
  totalSyntheticSessions: sessions.length,
  labs: LABS.length,
  levels: LEVELS.length,
  labLevelCombinations: LABS.length * LEVELS.length,
  mathSummary: labMathSummary,
  mathChecks,
  eduChecks,
  evalChecks,
  evaluatorMainOutput: evalMain,
  evaluatorEmptyTemplateOutput: evalEmpty,
  profileSummary,
};

writeFileSync(join(OUT_DIR, 'validation-report.json'), JSON.stringify(report, null, 2), 'utf8');
writeFileSync(
  join(OUT_DIR, 'synthetic-sessions.json'),
  JSON.stringify({ notice: report.notice, seed: SEED, count: sessions.length, sessions }, null, 2),
  'utf8'
);

// Cleanup ephemeral bundle directory
rmSync(TMP_DIR, { recursive: true, force: true });

// Print concise summary
const allChecks = [...mathChecks, ...eduChecks, ...evalChecks];
const passed = allChecks.filter((c) => c.passed).length;
console.log('=== PHASE 15 SYNTHETIC VALIDATION SUMMARY ===');
console.log('Notice: Synthetic simulation — not human participant data. Real N = 0.');
console.log(`Seed: ${SEED} | Synthetic sessions: ${sessions.length} (${LABS.length} labs × ${LEVELS.length} levels × ${PROFILES.length} profiles × 3)`);
console.log(`Checks passed: ${passed}/${allChecks.length}`);
for (const c of allChecks) {
  console.log(`  [${c.passed ? 'PASS' : 'FAIL'}] ${c.id}: ${c.name}${c.detail ? ` (${c.detail})` : ''}`);
}
if (passed !== allChecks.length) process.exit(1);
