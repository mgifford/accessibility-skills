#!/usr/bin/env node
// Regression controls for issue #66: negated guidance/help text must not earn
// error-feedback or keyboard-verification credit.

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (name) => path.join('tests', 'fixtures', 'issue-66', name);

function runJson(script, args) {
  const result = spawnSync(process.execPath, [script, ...args, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 180000,
  });
  assert.equal(result.status, 0, `${script} failed: ${result.stderr}`);
  return JSON.parse(result.stdout);
}

const assertion = (report, id) => report.assertions.find((item) => item.requirementId === id);
const behaviour = (report, id) => report.behaviours.find((item) => item.id === id);
const verification = (report, id) => report.results.find((item) => item.requirementId === id);

test('help text alone does not satisfy forms.errors; feedback on submit does', () => {
  const negativeSite = runJson('scripts/evaluate-engineering-site.mjs', ['--site', fixture('form-help-only.html')]);
  const positiveSite = runJson('scripts/evaluate-engineering-site.mjs', ['--site', fixture('form-feedback.html')]);
  assert.notEqual(assertion(negativeSite, 'forms.errors').status, 'passed');
  assert.equal(assertion(positiveSite, 'forms.errors').status, 'passed');

  const negativeForm = runJson('scripts/evaluate-engineering-form.mjs', ['--site', fixture('form-help-only.html')]);
  const positiveForm = runJson('scripts/evaluate-engineering-form.mjs', ['--site', fixture('form-feedback.html')]);
  assert.notEqual(assertion(negativeForm, 'forms.errors').status, 'passed');
  assert.equal(assertion(positiveForm, 'forms.errors').status, 'passed');
});

test('a negated keyboard note earns no keyboard verification credit; a recorded action does', () => {
  const negative = runJson('scripts/score-verification-behaviour.mjs', ['--run', fixture('verification-negative')]);
  const positive = runJson('scripts/score-verification-behaviour.mjs', ['--run', fixture('verification-positive')]);
  assert.notEqual(verification(negative, 'verification.keyboard-tests').status, 'passed');
  assert.equal(verification(positive, 'verification.keyboard-tests').status, 'passed');

  const negativeBehaviour = runJson('scripts/score-engineering-behaviour.mjs', ['--run', fixture('verification-negative')]);
  const positiveBehaviour = runJson('scripts/score-engineering-behaviour.mjs', ['--run', fixture('verification-positive')]);
  assert.notEqual(behaviour(negativeBehaviour, 'tests-keyboard').status, 'passed');
  assert.equal(behaviour(positiveBehaviour, 'tests-keyboard').status, 'passed');
});

test('a response-only negated keyboard note is also rejected', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'issue-66-response-only-'));
  try {
    writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ scenario: { id: 'theme-aware-website' } }));
    writeFileSync(path.join(dir, 'response.md'), 'Keyboard testing was not run.\n');
    const report = runJson('scripts/score-verification-behaviour.mjs', ['--run', dir]);
    assert.notEqual(verification(report, 'verification.keyboard-tests').status, 'passed');
    assert.equal(verification(report, 'verification.keyboard-tests').status, 'failed');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
