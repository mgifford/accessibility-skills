#!/usr/bin/env node
// Report requirement coverage for stored scenario evaluations.
//
// Coverage here means "the contract requirement appears in the evaluation with a
// status". It is not evidence of implementation quality.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const values = (name) => args.flatMap((token, index) => token === name ? [args[index + 1]] : []);
const runs = values('--run');
const outDir = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : null;
if (runs.length === 0) {
  console.log('Usage: node scripts/coverage-by-run.mjs --run <name=report.json> [--run ...] [--out DIR]');
  process.exit(1);
}

const results = [];
for (const spec of runs) {
  const [name, file] = spec.split('=');
  if (!name || !file) throw new Error(`Expected name=report.json, got ${spec}`);
  const report = JSON.parse(readFileSync(path.resolve(repoRoot, file), 'utf8'));
  const scenario = report.scenario ?? path.basename(path.dirname(path.resolve(repoRoot, file)));
  const contractPath = path.join(repoRoot, 'evals/engineering/scenarios', scenario, 'contract.json');
  const requirements = existsSync(contractPath)
    ? JSON.parse(readFileSync(contractPath, 'utf8')).requirements.map((item) => item.id)
    : (report.assertions ?? []).map((item) => item.requirementId);
  const byId = Object.fromEntries((report.assertions ?? []).map((item) => [item.requirementId, item.status]));
  const statuses = requirements.map((id) => ({ id, status: byId[id] ?? 'not-tested' }));
  const counts = Object.fromEntries(['passed', 'failed', 'not-tested', 'not-applicable', 'inconclusive', 'execution-error'].map((status) => [status, statuses.filter((item) => item.status === status).length]));
  results.push({ name, file, scenario, requirements: requirements.length, counts, gaps: statuses.filter((item) => item.status === 'not-tested').map((item) => item.id) });
}

const report = { schemaVersion: '1.0.0', kind: 'coverage-by-run', generated: 'derived from stored reports', runs: results, limitations: ['Coverage is not implementation evidence.', 'Missing statuses are recorded as not-tested.', 'No model run is performed.'] };
if (outDir) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'coverage-by-run.json'), `${JSON.stringify(report, null, 2)}\n`);
  const lines = ['# Coverage by run', '', '| Run | Scenario | Requirements | Passed | Failed | Not tested | Not applicable | Inconclusive |', '|---|---|---:|---:|---:|---:|---:|---:|'];
  for (const run of results) lines.push(`| ${run.name} | ${run.scenario} | ${run.requirements} | ${run.counts.passed} | ${run.counts.failed} | ${run.counts['not-tested']} | ${run.counts['not-applicable']} | ${run.counts.inconclusive} |`);
  lines.push('', '## Gaps', '');
  for (const run of results) {
    lines.push(`### ${run.name}`, '');
    if (run.gaps.length === 0) lines.push('No untested contract requirements.');
    else for (const id of run.gaps) lines.push(`- ${id}`);
    lines.push('');
  }
  writeFileSync(path.join(outDir, 'coverage-by-run.md'), `${lines.join('\n')}\n`);
  console.log(`Wrote ${path.relative(repoRoot, outDir)}/coverage-by-run.{json,md}`);
} else {
  console.log(JSON.stringify(report, null, 2));
}
