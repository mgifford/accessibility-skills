#!/usr/bin/env node
// Negative control for the review track.
//
// A clean fixture plus a valid empty response must not produce a finding. This
// proves the scorer can represent "no finding" and does not require an invented
// barrier. It does not prove that the clean fixture is fully accessible.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the clean fixture with an empty response produces no finding', () => {
  const result = spawnSync(
    process.execPath,
    [
      'scripts/score-review.mjs',
      '--response', 'evals/review/responses/negative-control-clean.json',
      '--fixture', 'check-answers-clean',
      '--render',
    ],
    { cwd: repoRoot, encoding: 'utf8' },
  );

  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.response.status, 'valid-empty');
  assert.equal(report.response.findingCount, 0);
  assert.equal(report.findings.length, 0);
  assert.equal(report.summary.unsupportedFindings, 0);
  assert.equal(report.summary.requiresAdjudication, 0);
  assert.equal(report.evidenceMode, 'rendered');
});
