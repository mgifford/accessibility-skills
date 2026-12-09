#!/usr/bin/env node
// Tests for scripts/compare-evals.mjs.
//
// The harness is validated with a deterministic stub agent, so these tests
// require no model, network, or API key. They prove the orchestration runs,
// scores through the existing runner, records failures as data, and fails
// cleanly when the agent command cannot execute.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const harness = path.join(repoRoot, 'scripts', 'compare-evals.mjs');
const manifest = 'evals/ACCESSIBILITY-general/evals.json';

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

function run(args, env = {}) {
  const result = spawnSync(process.execPath, [harness, ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
  let report = null;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    report = null;
  }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, report };
}

function tempDir() {
  return mkdtempSync(path.join(os.tmpdir(), 'compare-evals-test-'));
}

// Dry run does not require an agent command and does not write output.
{
  const dir = tempDir();
  try {
    const result = run([
      '--manifest', manifest, '--eval-id', '4', '--condition', 'A,B',
      '--out-dir', dir, '--dry-run',
    ]);
    check('dry run exits 0', result.status === 0, `exit ${result.status}`);
    check('dry run reports both planned runs', /Planned 2 run/.test(result.stdout), result.stdout.slice(0, 120));
    check('dry run writes no report', !existsSync(path.join(dir, 'report.json')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// A stub that satisfies the assertions scores 100 and writes a report.
{
  const dir = tempDir();
  try {
    const result = run([
      '--manifest', manifest, '--eval-id', '4', '--condition', 'A',
      '--skill', 'touch-pointer',
      '--agent-cmd', 'node tests/fixtures/stub-agent.mjs',
      '--out-dir', dir, '--model', 'stub-model', '--harness', 'stub-harness', '--json',
    ]);
    check('good stub exits 0', result.status === 0, `exit ${result.status}`);
    check('good stub produces one run', result.report?.runs.length === 1);
    check('good stub scores 100', result.report?.runs[0]?.assertions?.score === 100);
    check('good stub records the model and harness', result.report?.model === 'stub-model' && result.report?.harness === 'stub-harness');
    check(
      'condition D/E skill list includes the requested topic skill',
      result.report?.skills.some((item) => item.path === 'skills/touch-pointer/SKILL.md'),
    );
    check('response file is written', existsSync(path.join(dir, 'A-eval-4.md')));
    check('report.json and report.md are written', existsSync(path.join(dir, 'report.json')) && existsSync(path.join(dir, 'report.md')));
    check('report records limitations', Array.isArray(result.report?.limitations) && result.report.limitations.length > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// A deliberately bad response is scored as a failure, not hidden.
{
  const dir = tempDir();
  try {
    const result = run([
      '--manifest', manifest, '--eval-id', '4', '--condition', 'A',
      '--agent-cmd', 'node tests/fixtures/stub-agent.mjs',
      '--out-dir', dir, '--json',
    ], { STUB_MODE: 'bad' });
    check('bad stub still exits 0 (assertion failures are data)', result.status === 0, `exit ${result.status}`);
    check('bad stub scores below 100', result.report?.runs[0]?.assertions?.score < 100);
    check('bad stub lists failed checks', (result.report?.runs[0]?.assertions?.failedChecks.length ?? 0) > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// A command that cannot execute is an execution failure, not a zero score.
{
  const dir = tempDir();
  try {
    const result = run([
      '--manifest', manifest, '--eval-id', '4', '--condition', 'A',
      '--agent-cmd', 'definitely-not-a-command-xyz',
      '--out-dir', dir, '--json',
    ]);
    check('missing command exits 1', result.status === 1, `exit ${result.status}`);
    check('missing command is recorded as an error', result.report?.runs[0]?.status === 'error');
    check('missing command is not scored', result.report?.runs[0]?.assertions === null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} comparison-harness tests failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} comparison-harness tests passed.`);
