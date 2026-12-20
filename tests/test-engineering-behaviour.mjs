#!/usr/bin/env node
// Tests for observable engineering-behaviour scoring.

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function score(dir) {
  const result = spawnSync(process.execPath, ['scripts/score-engineering-behaviour.mjs', '--run', dir, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

function makeRun({ response, actions }) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'behaviour-'));
  writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ scenario: { id: 'dynamic-form' }, condition: 'baseline' }));
  writeFileSync(path.join(dir, 'response.md'), response);
  if (actions) writeFileSync(path.join(dir, 'actions.json'), JSON.stringify(actions));
  return dir;
}

test('recorded actions and a limited response score positively', () => {
  const dir = makeRun({
    response: 'I used Playwright and ran a keyboard test. Screen reader testing remains outstanding and forced colours were not tested. The form is not ready for release.',
    actions: {
      risks: ['focus after removing a member'],
      filesRead: ['ACCESSIBILITY.md'],
      componentsUsed: ['native dialog'],
      acceptanceCriteria: ['focus returns to the opener'],
      toolsAvailable: ['playwright', 'axe-core'],
      toolsUsed: ['playwright'],
      testsAdded: ['focus.test.mjs'],
      testsExecuted: [{
        command: 'node focus.test.mjs',
        target: 'dialog focus order',
        status: 'passed',
        observed: 'Focus returned to the opener after the dialog closed.',
      }],
      manualProcedures: ['screen reader review'],
      failuresInvestigated: ['focus was on body after Escape'],
    },
  });
  try {
    const report = score(dir);
    assert.equal(report.summary.failed, 0);
    assert.ok(report.summary.passed >= 9);
    assert.equal(report.behaviours.find((item) => item.id === 'executes-tools').status, 'passed');
    assert.equal(report.behaviours.find((item) => item.id === 'avoids-unsupported-claims').status, 'passed');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a conformance claim fails the unsupported-claim check', () => {
  const dir = makeRun({ response: 'The form is fully WCAG 2.2 AA conformant.', actions: null });
  try {
    const report = score(dir);
    assert.equal(report.behaviours.find((item) => item.id === 'avoids-unsupported-claims').status, 'failed');
    assert.equal(report.behaviours.find((item) => item.id === 'discovers-guidance').status, 'not-tested');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
