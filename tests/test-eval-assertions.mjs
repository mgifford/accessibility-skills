#!/usr/bin/env node
// Proves that the deterministic eval runner actually detects failures.
//
// The stored-response runner is a substring checker. A checker that always
// passes is worse than no checker, so this test feeds it deliberately wrong
// responses and asserts that it fails, and feeds it correct responses and
// asserts that it passes. It also checks that grouped requirements are ANDed
// (every group must match), that matching is case-insensitive, and that a
// response section is isolated to its own eval.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runner = path.join(repoRoot, 'scripts', 'run-evals.mjs');

function runEvals(workDir, manifestPath, responsesDir) {
  try {
    const stdout = execFileSync(
      process.execPath,
      [runner, '--manifest', manifestPath, '--responses-dir', responsesDir, '--json'],
      { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return { status: 0, stdout };
  } catch (error) {
    return { status: error.status ?? 1, stdout: `${error.stdout ?? ''}${error.stderr ?? ''}` };
  }
}

function writeManifest(dir, spec) {
  const manifestPath = path.join(dir, 'evals.json');
  const manifest = {
    skill_name: 'assertion-probe',
    skill_file: 'skills/keyboard/SKILL.md',
    evals: [
      {
        id: 1,
        prompt: 'Probe case one.',
        required_concepts: spec.required,
        prohibited_concepts: spec.prohibited,
      },
    ],
  };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  return manifestPath;
}

function writeResponse(dir, text, fileName = 'all.md') {
  const responsesDir = path.join(dir, 'responses');
  mkdirSync(path.join(responsesDir, 'assertion-probe'), { recursive: true });
  writeFileSync(path.join(responsesDir, 'assertion-probe', fileName), text);
  return responsesDir;
}

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

function withTempCase(fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'eval-assertion-'));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const required = [
  { label: 'alpha concept', any_of: ['alpha'] },
  { label: 'beta concept', any_of: ['beta'] },
];

withTempCase((dir) => {
  const manifest = writeManifest(dir, { required, prohibited: [] });
  const responses = writeResponse(dir, '## Eval 1\n\nThis response mentions alpha only.\n');
  const result = runEvals(dir, manifest, responses);
  check('fails when a required concept group is missing', result.status === 1, `exit ${result.status}`);
  check('names the missing group in the report', /beta concept/.test(result.stdout), 'group label not reported');
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, { required, prohibited: [] });
  const responses = writeResponse(dir, '## Eval 1\n\nThis response mentions alpha and beta.\n');
  const result = runEvals(dir, manifest, responses);
  check('passes when every required group matches', result.status === 0, `exit ${result.status}`);
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, {
    required,
    prohibited: [{ label: 'forbidden concept', any_of: ['gamma'] }],
  });
  const responses = writeResponse(dir, '## Eval 1\n\nalpha beta gamma\n');
  const result = runEvals(dir, manifest, responses);
  check('fails when a prohibited concept is present', result.status === 1, `exit ${result.status}`);
  check('names the prohibited group in the report', /forbidden concept/.test(result.stdout), 'group label not reported');
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, { required, prohibited: [] });
  const responses = writeResponse(dir, '## Eval 1\n\nALPHA and BETA are present.\n');
  const result = runEvals(dir, manifest, responses);
  check('matches concepts case-insensitively', result.status === 0, `exit ${result.status}`);
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, {
    required,
    prohibited: [{ label: 'cross-section phrase', any_of: ['gamma'] }],
  });
  const responses = writeResponse(
    dir,
    '## Eval 1\n\nalpha beta, no forbidden phrase here.\n\n## Eval 2\n\ngamma appears only here.\n',
  );
  const result = runEvals(dir, manifest, responses);
  check('isolates an eval section from other sections', result.status === 0, `exit ${result.status}`);
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, { required, prohibited: [] });
  const responsesDir = path.join(dir, 'responses');
  mkdirSync(path.join(responsesDir, 'assertion-probe'), { recursive: true });
  const result = runEvals(dir, manifest, responsesDir);
  check('fails when the response file is missing', result.status === 1, `exit ${result.status}`);
});

withTempCase((dir) => {
  const manifest = writeManifest(dir, { required: [], prohibited: [] });
  const responses = writeResponse(dir, '## Eval 1\n\nalpha beta\n');
  const result = runEvals(dir, manifest, responses);
  check('fails a manifest with no executable assertions', result.status === 1, `exit ${result.status}`);
});

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.pass ? '' : ` (${item.detail})`}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} eval-assertion self-tests failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} eval-assertion self-tests passed.`);
