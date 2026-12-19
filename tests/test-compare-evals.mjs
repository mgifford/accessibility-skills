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

// The factorial experiment is separate from A-E and supplies different guidance.
{
  const dir = tempDir();
  const echoA = path.join(dir, 'prompt-A.txt');
  const echoB = path.join(dir, 'prompt-B.txt');
  const echoC = path.join(dir, 'prompt-C.txt');
  const echoD = path.join(dir, 'prompt-D.txt');
  try {
    const dry = run([
      '--manifest', manifest, '--eval-id', '4', '--experiment', 'factorial',
      '--repeat', '2', '--out-dir', path.join(dir, 'dry'), '--dry-run',
    ]);
    check('factorial dry run exits 0', dry.status === 0, `exit ${dry.status}`);
    check('factorial dry run plans four conditions and two samples', /Planned 8 run/.test(dry.stdout), dry.stdout.slice(0, 160));
    check('factorial dry run names the separate experiment', /2x2/.test(dry.stdout));

    for (const [condition, file] of [['A', echoA], ['B', echoB], ['C', echoC], ['D', echoD]]) {
      const result = run([
        '--manifest', manifest, '--eval-id', '4', '--condition', condition,
        '--experiment', 'factorial', '--skill', 'keyboard',
        '--agent-cmd', 'node tests/fixtures/echo-agent.mjs',
        '--out-dir', path.join(dir, `out-${condition}`), '--json',
      ], { AGENT_ECHO_FILE: file });
      check(`factorial condition ${condition} exits 0`, result.status === 0, `exit ${result.status}`);
    }

    const promptA = readFileSync(echoA, 'utf8');
    const promptB = readFileSync(echoB, 'utf8');
    const promptC = readFileSync(echoC, 'utf8');
    const promptD = readFileSync(echoD, 'utf8');
    check('condition A receives neither skills nor evidence workflow', !/ACCESSIBILITY-general/.test(promptA) && !/Executed-evidence workflow/.test(promptA));
    check('condition B receives skills but not the evidence workflow', /ACCESSIBILITY-general/.test(promptB) && !/Executed-evidence workflow/.test(promptB));
    check('condition C receives the evidence workflow but not skills', !/ACCESSIBILITY-general/.test(promptC) && /Executed-evidence workflow/.test(promptC));
    check('condition D receives both', /ACCESSIBILITY-general/.test(promptD) && /Executed-evidence workflow/.test(promptD));

    const report = JSON.parse(readFileSync(path.join(dir, 'out-D', 'report.json'), 'utf8'));
    check('factorial report names the experiment', report.experiment?.id === 'factorial');
    check('factorial report records the evidence workflow hash', /^[a-f0-9]{64}$/.test(report.evidenceWorkflow?.sha256 ?? ''));
    check('factorial report records prompt guidance hashes', /^[a-f0-9]{64}$/.test(report.guidance?.D?.sha256 ?? ''));
    check('factorial report records unavailable token usage honestly', report.runs[0]?.usage?.tokens === null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Repeats are separate runs and separate response files.
{
  const dir = tempDir();
  try {
    const result = run([
      '--manifest', manifest, '--eval-id', '4', '--condition', 'A',
      '--experiment', 'factorial', '--repeat', '2',
      '--agent-cmd', 'node tests/fixtures/echo-agent.mjs',
      '--out-dir', dir, '--json',
    ]);
    check('repeat run exits 0', result.status === 0, `exit ${result.status}`);
    check('repeat run records two runs', result.report?.runs.length === 2);
    check('repeat run records sample numbers', result.report?.runs.map((item) => item.sample).join(',') === '1,2');
    check('repeat run writes two response files', existsSync(path.join(dir, 'A-eval-4-r1.md')) && existsSync(path.join(dir, 'A-eval-4-r2.md')));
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
