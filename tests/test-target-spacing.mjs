#!/usr/bin/env node
// Tests the geometric target-spacing observation on the preserved live form.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the live form small targets meet the geometric spacing observation', () => {
  const result = spawnSync(process.execPath, [
    'scripts/check-target-spacing.mjs',
    '--file', 'evals/results/engineering-live-form-2026-12-10/site/index.html',
    '--json',
  ], { cwd: repoRoot, encoding: 'utf8', timeout: 120000 });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.ok(report.smallTargets > 0);
  assert.equal(report.pass, true);
  assert.deepEqual(report.failures, []);
});
