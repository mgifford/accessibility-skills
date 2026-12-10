#!/usr/bin/env node
// Tests for the dynamic-form evaluator. The reference fixture is hand-authored.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reference = path.join(repoRoot, 'tests/fixtures/engineering-form-reference.html');

function evaluate(site) {
  const result = spawnSync(process.execPath, ['scripts/evaluate-engineering-form.mjs', '--site', site, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the form reference passes the implemented assertions and leaves the rest not-tested', () => {
  const report = evaluate(reference);
  assert.equal(report.summary.failed, 0);
  assert.ok(report.summary.passed >= 12);
  assert.ok(report.summary.notTested >= 10);
  const ids = report.assertions.map((item) => item.requirementId);
  for (const id of ['structure.landmarks', 'names.controls', 'forms.labels', 'forms.groups', 'forms.errors', 'theme.reflow']) {
    assert.ok(ids.includes(id), id);
  }
});

test('a broken form fails label and group checks', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-form-'));
  try {
    const source = readFileSync(reference, 'utf8')
      .replace('<label for="name">Full name</label>', '<span>Full name</span>')
      .replace('<legend>Does anyone else live with you?</legend>', '');
    const broken = path.join(dir, 'index.html');
    writeFileSync(broken, source);
    const report = evaluate(broken);
    const byId = Object.fromEntries(report.assertions.map((item) => [item.requirementId, item]));
    assert.equal(byId['forms.labels'].status, 'failed');
    assert.equal(byId['forms.groups'].status, 'failed');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
