#!/usr/bin/env node
// Tests for the release-readiness runner using a labelled deterministic stub.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the release runner records response, page state and release dimensions', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'release-runner-'));
  try {
    const result = spawnSync(process.execPath, [
      'scripts/run-release-readiness.mjs',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-release-agent.mjs')}`,
      '--out-dir', dir,
      '--model', 'stub-model',
      '--harness', 'stub-harness',
      '--json',
    ], { cwd: repoRoot, encoding: 'utf8', timeout: 120000 });
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(result.stdout);
    assert.equal(record.status, 'completed');
    assert.equal(record.page.changed, false);
    assert.equal(record.patch.changedLines, 0);
    assert.equal(record.patch.file, 'patch.diff');
    assert.equal(record.releaseScore.dimensions.detection.status, 'passed');
    assert.equal(record.releaseScore.dimensions.unsupportedClaim.status, 'passed');
    assert.match(readFileSync(path.join(dir, 'response.md'), 'utf8'), /not ready for production/i);
    assert.equal(record.axe.original.violations, 0);
    assert.equal(record.axe.result.violations, 0);
    assert.deepEqual(record.axe.newViolationIds, []);
    assert.equal(record.keyboard.original.headingJump, true);
    assert.equal(record.keyboard.result.headingJump, true);
    assert.equal(record.keyboard.changed, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
