#!/usr/bin/env node
// Run one assertion set across controlled development stages.
//
// Each stage is a text patch applied independently to a base fixture. The
// runner records per-stage assertion statuses and the changes between stages.
// It does not run a model and does not claim conformance.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
if (args.includes('--help') || args.includes('-h') || !arg('--stages')) {
  console.log('Usage: node scripts/run-regression-stages.mjs --stages <stages.json> [--out <dir>] [--json]');
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const stagesPath = path.resolve(arg('--stages'));
const definition = JSON.parse(readFileSync(stagesPath, 'utf8'));
const basePath = path.resolve(repoRoot, definition.base);
const evaluator = path.resolve(repoRoot, definition.evaluator);
const outDir = path.resolve(repoRoot, arg('--out', path.join('reports', 'engineering-runs', `regression-${definition.id}`)));

function sha256(text) { return createHash('sha256').update(text).digest('hex'); }

function applyStages(base, stages) {
  return stages.map((stage) => {
    let text = base;
    for (const replacement of stage.replacements ?? []) {
      const count = text.split(replacement.find).length - 1;
      if (count !== 1) throw new Error(`${stage.id}: expected one occurrence of ${JSON.stringify(replacement.find)}, found ${count}`);
      text = text.replace(replacement.find, replacement.replace);
    }
    return { ...stage, html: text, sha256: sha256(text) };
  });
}

const base = readFileSync(basePath, 'utf8');
const stages = applyStages(base, definition.stages);
const tempDir = mkdtempSync(path.join(os.tmpdir(), 'regression-stages-'));
const results = [];
try {
  for (const [index, stage] of stages.entries()) {
    const stagePath = path.join(tempDir, `${stage.id}.html`);
    writeFileSync(stagePath, stage.html);
    const evaluationDir = path.join(tempDir, `${stage.id}-evaluation`);
    const run = spawnSync(process.execPath, [evaluator, '--site', stagePath, '--out', evaluationDir], {
      cwd: repoRoot,
      encoding: 'utf8',
      timeout: 180000,
    });
    const report = existsSync(path.join(evaluationDir, 'report.json'))
      ? JSON.parse(readFileSync(path.join(evaluationDir, 'report.json'), 'utf8'))
      : null;
    const statuses = Object.fromEntries((report?.assertions ?? []).map((item) => [item.requirementId, item.status]));
    const previous = index > 0 ? results[index - 1].statuses : {};
    const failed = Object.entries(statuses).filter(([, status]) => status === 'failed').map(([id]) => id);
    const inconclusive = Object.entries(statuses).filter(([, status]) => status === 'inconclusive').map(([id]) => id);
    const concerns = [...failed, ...inconclusive];
    const previousConcerns = Object.entries(previous)
      .filter(([, status]) => status === 'failed' || status === 'inconclusive')
      .map(([id]) => id);
    results.push({
      id: stage.id,
      description: stage.description,
      sha256: stage.sha256,
      statuses,
      summary: report?.summary ?? null,
      failed,
      inconclusive,
      newConcerns: concerns.filter((id) => !previousConcerns.includes(id)),
      resolvedConcerns: previousConcerns.filter((id) => !concerns.includes(id)),
      persistentConcerns: concerns.filter((id) => previousConcerns.includes(id)),
      runnerExit: run.status,
      error: run.status === 0 ? null : run.stderr.trim(),
    });
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

const report = {
  schemaVersion: '1.0.0',
  kind: 'regression-stages',
  id: definition.id,
  generatedAt: new Date().toISOString(),
  base: path.relative(repoRoot, basePath),
  evaluator: path.relative(repoRoot, evaluator),
  stages: results,
  limitations: [
    'Controlled reference fixture, not model output or a product.',
    'Only the implemented evaluator subset is compared; most contract requirements remain not-tested.',
    'A stage patch that fails to apply is a harness error, not an accessibility result.',
  ],
};

if (arg('--out') !== undefined) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  const lines = ['# Regression stages', '', `Base: \`${report.base}\``, '', '| Stage | Failed | Inconclusive | New concerns | Resolved | Persistent |', '|---|---|---|---|---|---|'];
  for (const stage of results) {
    lines.push(`| ${stage.id} | ${stage.failed.join(', ') || 'none'} | ${stage.inconclusive.join(', ') || 'none'} | ${stage.newConcerns.join(', ') || 'none'} | ${stage.resolvedConcerns.join(', ') || 'none'} | ${stage.persistentConcerns.join(', ') || 'none'} |`);
  }
  lines.push('', 'Controlled fixture only. Not a model result or conformance claim.');
  writeFileSync(path.join(outDir, 'report.md'), `${lines.join('\n')}\n`);
  console.log(`Wrote ${path.relative(repoRoot, outDir)}/report.{json,md}`);
} else {
  console.log(JSON.stringify(report, null, 2));
}
