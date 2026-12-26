import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Pilot evaluation script implementing brief/QA.md and Phase 12 protocol.
 * Usage: node scripts/evaluate-pilot.mjs [path/to/pilot.csv] [--json]
 * Never fabricates rows; reports N=0 and withholds outcome metrics on empty templates.
 */
const args = process.argv.slice(2);
const asJson = args.includes('--json');
const csvPath = args.find((a) => !a.startsWith('--')) ?? 'brief/pilot.csv';
const raw = readFileSync(resolve(process.cwd(), csvPath), 'utf8').trim();
const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);

if (lines.length === 0) {
  console.error('Error: CSV file is empty.');
  process.exit(1);
}

const headers = lines[0].split(',').map((h) => h.trim());
const rows = lines.slice(1).map((line) => {
  const vals = line.split(',').map((v) => v.trim());
  const obj = {};
  headers.forEach((h, i) => {
    obj[h] = vals[i] ?? '';
  });
  return obj;
});

const parseNum = (v) => {
  if (v === '' || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const inRange = (n, min, max) => n !== null && n >= min && n <= max;

const seenIds = new Set();
const duplicateIds = [];
const invalidRows = [];
const pairedGains = [];
const preScores = [];
const postScores = [];
const delayedScores = [];
const appliedPre = [];
const appliedPost = [];

let nMissing = 0;
let nCompletedUnaided = 0;
let nDelayed = 0;
let highConfErrPre = 0;
let highConfErrPost = 0;
let rightAnsWrongReason = 0;
let transferAfterRepairPass = 0;
let transferAfterRepairTotal = 0;

for (let idx = 0; idx < rows.length; idx++) {
  const r = rows[idx];
  const pid = r.participant_code ?? r.participant_id ?? r.id ?? '';
  if (pid) {
    if (seenIds.has(pid)) duplicateIds.push(pid);
    else seenIds.add(pid);
  }

  const maxItems = parseNum(r.eligible_items) ?? 4;
  const pre = parseNum(r.pre_correct_of_4);
  const post = parseNum(r.post_correct_of_4);
  const delayed = parseNum(r.delayed_correct_of_4);
  const hPre = parseNum(r.high_confidence_errors_pre);
  const hPost = parseNum(r.high_confidence_errors_post);
  const aPre = parseNum(r.pre_applied_of_2 ?? r.applied_pre_0_to_2);
  const aPost = parseNum(r.post_applied_of_2 ?? r.applied_post_0_to_2);
  const rawr = parseNum(r.right_answer_wrong_reason);

  const badPre = pre !== null && !inRange(pre, 0, maxItems);
  const badPost = post !== null && !inRange(post, 0, maxItems);
  const badDel = delayed !== null && !inRange(delayed, 0, maxItems);
  if (badPre || badPost || badDel || (pid && duplicateIds.includes(pid))) {
    invalidRows.push(pid || `row_${idx + 2}`);
    nMissing++;
    continue;
  }

  if (r.completed_unaided === 'true' || r.completed_unaided === '1' || r.completed_unaided === 'yes') {
    nCompletedUnaided++;
  }
  if (delayed !== null) {
    nDelayed++;
    delayedScores.push((delayed / maxItems) * 100);
  }
  if (hPre !== null) highConfErrPre += hPre;
  if (hPost !== null) highConfErrPost += hPost;
  if (rawr !== null) rightAnsWrongReason += rawr;
  if (aPre !== null && inRange(aPre, 0, 2)) appliedPre.push(aPre);
  if (aPost !== null && inRange(aPost, 0, 2)) appliedPost.push(aPost);

  if (r.transfer_after_repair === 'true' || r.transfer_after_repair === '1') {
    transferAfterRepairTotal++;
    transferAfterRepairPass++;
  } else if (r.transfer_after_repair === 'false' || r.transfer_after_repair === '0') {
    transferAfterRepairTotal++;
  }

  if (pre === null || post === null || (r.missing_reason ?? '') !== '' || maxItems <= 0) {
    nMissing++;
  } else {
    preScores.push((pre / maxItems) * 100);
    postScores.push((post / maxItems) * 100);
    pairedGains.push(((post - pre) / maxItems) * 100);
  }
}

const mean = (arr) => (arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
const median = (arr) => {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const nStarted = rows.length;
const result = {
  sourceCsv: csvPath,
  nStarted,
  nPaired: pairedGains.length,
  nMissing,
  nDelayed,
  duplicateIds,
  invalidRows,
  meanBaselinePct: mean(preScores) !== null ? Number(mean(preScores).toFixed(2)) : null,
  meanTransferPct: mean(postScores) !== null ? Number(mean(postScores).toFixed(2)) : null,
  meanPairedGainPts: mean(pairedGains) !== null ? Number(mean(pairedGains).toFixed(2)) : null,
  medianPairedGainPts: median(pairedGains) !== null ? Number(median(pairedGains).toFixed(2)) : null,
  completionRatePct: nStarted > 0 ? Number(((nCompletedUnaided / nStarted) * 100).toFixed(1)) : null,
  highConfErrorsPre: highConfErrPre,
  highConfErrorsPost: highConfErrPost,
  rightAnswerWrongReasonTotal: rightAnsWrongReason,
  meanAppliedPreRubric: mean(appliedPre) !== null ? Number(mean(appliedPre).toFixed(2)) : null,
  meanAppliedPostRubric: mean(appliedPost) !== null ? Number(mean(appliedPost).toFixed(2)) : null,
  meanDelayedPct: mean(delayedScores) !== null ? Number(mean(delayedScores).toFixed(2)) : null,
  transferAfterRepair: `${transferAfterRepairPass}/${transferAfterRepairTotal}`,
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

console.log(`Source CSV: ${csvPath}`);
console.log(`N started: ${result.nStarted}`);
console.log(`N paired (complete pre & post): ${result.nPaired}`);
console.log(`N missing / excluded: ${result.nMissing}`);
console.log(`N delayed (Form C): ${result.nDelayed}`);
if (duplicateIds.length > 0) console.log(`Duplicate IDs excluded: ${duplicateIds.join(', ')}`);
if (invalidRows.length > 0) console.log(`Invalid rows excluded: ${invalidRows.join(', ')}`);

if (nStarted === 0) {
  console.log('Status: No participant data collected yet. Mean paired gain and completion rate withheld.');
} else {
  console.log(`Baseline accuracy (mean): ${result.meanBaselinePct ?? 'N/A'}%`);
  console.log(`Transfer accuracy (mean): ${result.meanTransferPct ?? 'N/A'}%`);
  console.log(`Mean paired gain (percentage points): ${result.meanPairedGainPts ?? 'N/A'}`);
  console.log(`Median paired gain (percentage points): ${result.medianPairedGainPts ?? 'N/A'}`);
  console.log(`Unaided completion rate: ${result.completionRatePct ?? 'N/A'}%`);
  console.log(`High-confidence errors (pre / post): ${highConfErrPre} / ${highConfErrPost}`);
  console.log(`Correct answer + wrong reason count: ${rightAnsWrongReason}`);
  console.log(`Delayed Form C accuracy (mean): ${result.meanDelayedPct ?? 'N/A'}%`);
  console.log(`Applied challenge rubric (0-2 mean pre / post): ${result.meanAppliedPreRubric ?? 'N/A'} / ${result.meanAppliedPostRubric ?? 'N/A'}`);
  console.log(`Independent transfer after repair: ${result.transferAfterRepair}`);
}
