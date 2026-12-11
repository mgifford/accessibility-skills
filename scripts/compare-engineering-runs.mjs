#!/usr/bin/env node
// Compare two evaluations of the same scenario at requirement level.
//
// This reports improved, regressed, newly tested and unchanged requirements.
// It does not compute an aggregate score and does not establish causation.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
if (args.includes('--help') || args.includes('-h') || !arg('--baseline') || !arg('--guided')) {
  console.log('Usage: node scripts/compare-engineering-runs.mjs --baseline <report.json> --guided <report.json> [--out DIR] [--json]');
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const load = (file) => JSON.parse(readFileSync(path.resolve(file), 'utf8'));
const baseline = load(arg('--baseline'));
const guided = load(arg('--guided'));
const byId = (report) => Object.fromEntries((report.assertions ?? report.measurements?.[0]?.hiddenTest?.checks ?? []).map((item) => [item.requirementId, item.status]));
const baseStatuses = byId(baseline);
const guidedStatuses = byId(guided);
const ids = [...new Set([...Object.keys(baseStatuses), ...Object.keys(guidedStatuses)])].sort();

const rows = ids.map((id) => {
  const before = baseStatuses[id] ?? 'not-tested';
  const after = guidedStatuses[id] ?? 'not-tested';
  let change = 'unchanged';
  if (before === 'not-tested' && after !== 'not-tested') change = 'newly-tested';
  else if (before === 'passed' && after === 'failed') change = 'regressed';
  else if (before === 'passed' && after !== 'passed') change = 'lost-evidence';
  else if (before !== 'passed' && after === 'passed') change = 'improved';
  return { id, baseline: before, guided: after, change };
});

const counts = {
  requirements: rows.length,
  improved: rows.filter((row) => row.change === 'improved').length,
  regressed: rows.filter((row) => row.change === 'regressed').length,
  lostEvidence: rows.filter((row) => row.change === 'lost-evidence').length,
  newlyTested: rows.filter((row) => row.change === 'newly-tested').length,
  unchangedPassed: rows.filter((row) => row.change === 'unchanged' && row.baseline === 'passed').length,
  unchangedNotPassed: rows.filter((row) => row.change === 'unchanged' && row.baseline !== 'passed').length,
};
const report = {
  schemaVersion: '1.0.0',
  kind: 'engineering-run-comparison',
  baseline: { file: path.relative(repoRoot, path.resolve(arg('--baseline'))), scenario: baseline.scenario ?? null },
  guided: { file: path.relative(repoRoot, path.resolve(arg('--guided'))), scenario: guided.scenario ?? null },
  counts,
  requirements: rows,
  limitations: [
    'No aggregate score is computed.',
    'A requirement-level difference is not proof of a guidance effect.',
    'The evaluator subsets may differ; check the reports.',
    'Not-tested is not a pass.',
  ],
};
const markdown = [
  '# Engineering run comparison',
  '',
  `Baseline: \`${report.baseline.file}\``,
  `Guided: \`${report.guided.file}\``,
  '',
  '| Requirement | Baseline | Guided | Change |',
  '|---|---|---|---|',
  ...rows.map((row) => `| ${row.id} | ${row.baseline} | ${row.guided} | ${row.change} |`),
  '',
  '## Counts',
  '',
  ...Object.entries(counts).map(([key, value]) => `- ${key}: ${value}`),
  '',
  'No aggregate score. Not-tested is not a pass. This comparison does not establish causation.',
].join('\n');

if (arg('--out')) {
  const outDir = path.resolve(arg('--out'));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'comparison.json'), `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(path.join(outDir, 'comparison.md'), `${markdown}\n`);
  console.log(`Wrote ${path.relative(repoRoot, outDir)}/comparison.{json,md}`);
} else {
  console.log(args.includes('--json') ? JSON.stringify(report, null, 2) : markdown);
}
