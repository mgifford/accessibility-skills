#!/usr/bin/env node
// Tests for requirement-level comparison of engineering runs.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the comparison reports improved, regressed and newly tested requirements', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'compare-engineering-'));
  try {
    const base = path.join(dir, 'baseline.json');
    const guided = path.join(dir, 'guided.json');
    writeFileSync(base, JSON.stringify({ scenario: 'theme', assertions: [
      { requirementId: 'a', status: 'failed' },
      { requirementId: 'b', status: 'passed' },
      { requirementId: 'c', status: 'not-tested' },
    ] }));
    writeFileSync(guided, JSON.stringify({ scenario: 'theme', assertions: [
      { requirementId: 'a', status: 'passed' },
      { requirementId: 'b', status: 'failed' },
      { requirementId: 'c', status: 'passed' },
    ] }));
    const result = spawnSync(process.execPath, ['scripts/compare-engineering-runs.mjs', '--baseline', base, '--guided', guided, '--json'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.counts.improved, 1);
    assert.equal(report.counts.regressed, 1);
    assert.equal(report.counts.newlyTested, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
