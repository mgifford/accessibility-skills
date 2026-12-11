#!/usr/bin/env node
// Tests for the theme-aware site evaluator. The reference fixture is
// hand-authored; it is not model output and not a conformance result.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reference = path.join(repoRoot, 'tests/fixtures/engineering-theme-reference.html');

function evaluate(site) {
  const result = spawnSync(process.execPath, ['scripts/evaluate-engineering-site.mjs', '--site', site, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('the reference fixture passes the implemented assertions and reports the rest as not-tested', () => {
  const report = evaluate(reference);
  assert.equal(report.summary.failed, 0);
  assert.ok(report.summary.passed >= 18);
  assert.ok(report.summary.notTested >= 3);
  const ids = report.assertions.map((item) => item.requirementId);
  for (const id of ['structure.landmarks', 'structure.language', 'names.controls', 'theme.contrast', 'theme.reflow']) {
    assert.ok(ids.includes(id), id);
  }
});

test('a broken fixture fails the implemented structural checks', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-site-'));
  try {
    const source = readFileSync(reference, 'utf8')
      .replace('<html lang="en">', '<html>')
      .replace('<main id="main">', '<div id="main">')
      .replace('</main>', '</div>');
    const broken = path.join(dir, 'index.html');
    writeFileSync(broken, source);
    const report = evaluate(broken);
    const byId = Object.fromEntries(report.assertions.map((item) => [item.requirementId, item]));
    assert.equal(byId['structure.landmarks'].status, 'failed');
    assert.equal(byId['structure.language'].status, 'failed');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
