#!/usr/bin/env node
// Tests the keyboard observation against the preserved live release pages.
// These are saved artifacts, not a new model run.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function observe(file) {
  const result = spawnSync(process.execPath, ['scripts/check-page-keyboard.mjs', '--file', file, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the preserved release pages show a skip-link and heading-order delta', () => {
  const original = observe('evals/results/engineering-live-release-2026-12-10/page.original.html');
  const fixed = observe('evals/results/engineering-live-release-2026-12-10/page.html');
  assert.equal(original.headingJump, true);
  assert.equal(original.skipLink.focusMoved, false);
  assert.equal(fixed.headingJump, false);
  assert.equal(fixed.skipLink.focusMoved, true);
});
