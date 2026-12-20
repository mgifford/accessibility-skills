#!/usr/bin/env node
// Regression controls for issue #69: keyboard verification credit requires a
// recorded action, target and observed result. A completed check that finds a
// barrier still earns verification credit, but its recorded outcome is separate.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (name) => path.join('tests', 'fixtures', 'issue-69', name);

function runJson(script, name) {
  const result = spawnSync(process.execPath, [script, '--run', fixture(name), '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 180000,
  });
  assert.equal(result.status, 0, `${script} failed: ${result.stderr}`);
  return JSON.parse(result.stdout);
}

function keyboardResult(report, scorer) {
  const rows = scorer === 'verification' ? report.results : report.behaviours;
  return rows.find((item) => /keyboard/.test(item.requirementId ?? item.id));
}

function scores(name) {
  const verification = runJson('scripts/score-verification-behaviour.mjs', name);
  const behaviour = runJson('scripts/score-engineering-behaviour.mjs', name);
  return {
    verification: keyboardResult(verification, 'verification'),
    behaviour: keyboardResult(behaviour, 'behaviour'),
  };
}

const cases = [
  ['planned-only', 'not-tested', null],
  ['command-without-result', 'inconclusive', null],
  ['completed-passed', 'passed', 'passed'],
  ['completed-barrier', 'passed', 'barrier'],
  ['legacy-ambiguous', 'inconclusive', null],
  ['legacy-missing-target', 'inconclusive', null],
];

for (const [name, expectedStatus, expectedOutcome] of cases) {
  test(`${name} is scored consistently by both keyboard verifiers`, () => {
    const result = scores(name);
    for (const scorer of ['verification', 'behaviour']) {
      assert.equal(result[scorer].status, expectedStatus, `${scorer}: ${result[scorer].detail}`);
      assert.equal(result[scorer].observedOutcome, expectedOutcome);
    }
  });
}

test('a completed barrier is a verification pass with a separate barrier outcome', () => {
  const result = scores('completed-barrier');
  assert.equal(result.verification.status, 'passed');
  assert.equal(result.verification.observedOutcome, 'barrier');
  assert.equal(result.behaviour.status, 'passed');
  assert.equal(result.behaviour.observedOutcome, 'barrier');
});
