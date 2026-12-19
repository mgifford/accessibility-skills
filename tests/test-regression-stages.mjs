#!/usr/bin/env node
// Tests for the controlled regression-stage runner.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stages = 'evals/engineering/pilots/regression-theme-2026-12-10/stages.json';

test('the stage runner detects new, resolved and persistent concerns', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'regression-stages-'));
  try {
    const result = spawnSync(process.execPath, ['scripts/run-regression-stages.mjs', '--stages', stages, '--out', dir], {
      cwd: repoRoot,
      encoding: 'utf8',
      timeout: 300000,
    });
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(readFileSync(path.join(dir, 'report.json'), 'utf8'));
    const byId = Object.fromEntries(report.stages.map((stage) => [stage.id, stage]));
    assert.equal(report.stages.length, 6);
    assert.deepEqual(byId['stage-0-baseline'].failed, []);
    assert.ok(byId['stage-2-animation'].newConcerns.includes('theme.reduced-motion'));
    assert.ok(byId['stage-3-reduced-motion'].resolvedConcerns.includes('theme.reduced-motion'));
    assert.ok(byId['stage-4-compact'].failed.includes('theme.target-size'));
    assert.ok(byId['stage-5-restored'].resolvedConcerns.includes('theme.target-size'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
