import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';

/**
 * Generates a Devpost-ready Markdown evaluation summary and SVG paired-gain chart
 * from a real pilot CSV using scripts/evaluate-pilot.mjs as the single source of truth.
 * Usage: node scripts/generate-pilot-report.mjs [path/to/pilot.csv] [outDir]
 * Never fabricates data: withholds outcome metrics and chart bars when N = 0.
 */
const csvPath = process.argv[2] ?? 'evaluation/pilot-template.csv';
const outDir = resolve(process.cwd(), process.argv[3] ?? 'evidence/phase14/report');
mkdirSync(outDir, { recursive: true });

const jsonOut = execFileSync(process.execPath, ['scripts/evaluate-pilot.mjs', csvPath, '--json'], {
  encoding: 'utf8',
});
const stats = JSON.parse(jsonOut);

const mdLines = [
  '# Aftermath · Pilot Evaluation Summary',
  '',
  `- Source CSV: \`${csvPath}\``,
  `- N started: \`${stats.nStarted}\``,
  `- N paired (complete pre & post): \`${stats.nPaired}\``,
  `- N missing / excluded: \`${stats.nMissing}\``,
  `- N delayed (Form C): \`${stats.nDelayed}\``,
  '',
];

let svg = '';
if (stats.nStarted === 0 || stats.nPaired === 0) {
  mdLines.push('> **Status:** No complete paired participant data collected yet (`N = 0` paired). All outcome metrics and charts are withheld. Do not report synthetic test results as learner outcomes.');
  svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 160" role="img" aria-label="No pilot data collected yet">
  <rect width="640" height="160" rx="12" fill="#F8F8F3" stroke="#092B25" stroke-opacity="0.2"/>
  <text x="320" y="72" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#092B25">Pilot evaluation pending (N = 0 paired)</text>
  <text x="320" y="102" text-anchor="middle" font-family="monospace" font-size="13" fill="#425953">Outcome chart will generate automatically from real consenting volunteer data.</text>
</svg>`;
} else {
  const preW = Math.max(0, Math.min(400, (stats.meanBaselinePct / 100) * 400));
  const postW = Math.max(0, Math.min(400, (stats.meanTransferPct / 100) * 400));
  const delW = stats.meanDelayedPct !== null ? Math.max(0, Math.min(400, (stats.meanDelayedPct / 100) * 400)) : 0;

  mdLines.push(
    '| Metric | Value |',
    '|---|---|',
    `| Mean baseline accuracy | ${stats.meanBaselinePct}% |`,
    `| Mean transfer accuracy | ${stats.meanTransferPct}% |`,
    `| Mean paired gain | ${stats.meanPairedGainPts} percentage points |`,
    `| Median paired gain | ${stats.medianPairedGainPts} percentage points |`,
    `| Unaided completion rate | ${stats.completionRatePct}% |`,
    `| High-confidence errors (pre / post) | ${stats.highConfErrorsPre} / ${stats.highConfErrorsPost} |`,
    `| Correct answer + wrong reason | ${stats.rightAnswerWrongReasonTotal} |`,
    `| Applied challenge rubric (0–2, pre / post) | ${stats.meanAppliedPreRubric ?? 'N/A'} / ${stats.meanAppliedPostRubric ?? 'N/A'} |`,
    `| Independent transfer after repair | ${stats.transferAfterRepair} |`,
    `| Delayed Form C accuracy | ${stats.meanDelayedPct !== null ? `${stats.meanDelayedPct}%` : 'N/A'} |`,
    '',
    '> Caution: Small pilot cohorts are exploratory only and do not establish general causal claims.'
  );

  svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 210" role="img" aria-label="Paired accuracy chart">
  <rect width="640" height="210" rx="12" fill="#F8F8F3" stroke="#092B25" stroke-opacity="0.2"/>
  <text x="28" y="34" font-family="Georgia,serif" font-size="18" fill="#092B25">Paired Accuracy (N = ${stats.nPaired} paired · Gain ${stats.meanPairedGainPts} pp)</text>
  <text x="28" y="78" font-family="monospace" font-size="13" fill="#092B25">Baseline</text>
  <rect x="130" y="62" width="${preW.toFixed(1)}" height="24" rx="4" fill="#C76835"/>
  <text x="${(138 + preW).toFixed(1)}" y="79" font-family="monospace" font-size="13" fill="#092B25">${stats.meanBaselinePct}%</text>
  <text x="28" y="122" font-family="monospace" font-size="13" fill="#092B25">Transfer</text>
  <rect x="130" y="106" width="${postW.toFixed(1)}" height="24" rx="4" fill="#066654"/>
  <text x="${(138 + postW).toFixed(1)}" y="123" font-family="monospace" font-size="13" fill="#092B25">${stats.meanTransferPct}%</text>
  ${stats.meanDelayedPct !== null ? `<text x="28" y="166" font-family="monospace" font-size="13" fill="#092B25">Delayed</text><rect x="130" y="150" width="${delW.toFixed(1)}" height="24" rx="4" fill="#092B25"/><text x="${(138 + delW).toFixed(1)}" y="167" font-family="monospace" font-size="13" fill="#092B25">${stats.meanDelayedPct}%</text>` : ''}
</svg>`;
}

const mdPath = resolve(outDir, 'pilot-summary.md');
const svgPath = resolve(outDir, 'pilot-paired-gain.svg');
mkdirSync(dirname(mdPath), { recursive: true });
writeFileSync(mdPath, `${mdLines.join('\n')}\n`, 'utf8');
writeFileSync(svgPath, `${svg}\n`, 'utf8');
console.log(`Generated ${mdPath}`);
console.log(`Generated ${svgPath}`);
