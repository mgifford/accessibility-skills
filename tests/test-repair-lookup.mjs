#!/usr/bin/env node
// Tests for scripts/repair-lookup.mjs.
//
// The integration case runs only when a local canonical checkout with the
// published catalogue is available. CI intentionally does not fetch it, so the
// test validates the CLI contract and failure behavior there and performs the
// real lookup locally.

import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(repoRoot, 'scripts', 'repair-lookup.mjs');

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

function run(args) {
  return spawnSync(process.execPath, [script, ...args], { cwd: repoRoot, encoding: 'utf8' });
}

{
  const result = run(['--help']);
  check('help exits 0', result.status === 0, `exit ${result.status}`);
  check('help documents the canonical option', /--canonical/.test(result.stdout));
}

{
  const result = run([]);
  check('requires at least one query field', result.status === 1, `exit ${result.status}`);
}

{
  const result = run(['--canonical', '/tmp/definitely-not-a-canonical-checkout', '--component', 'dialog']);
  check('missing catalogue fails clearly', result.status === 1, `exit ${result.status}`);
  check('does not invent a fallback', /No network fallback is attempted/.test(result.stderr));
}

const canonicalCandidates = [
  process.env.ACCESSIBILITY_MD_DIR,
  path.join(repoRoot, '..', 'ACCESSIBILITY.md'),
  path.join(repoRoot, '.canonical-review'),
].filter(Boolean);

const canonical = canonicalCandidates.find((candidate) => existsSync(path.join(
  candidate,
  'examples',
  'repair-catalogue',
  'generated',
  'repair-patterns',
  'catalogue.json',
)));

if (canonical) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'repair-lookup-'));
  const contextPath = path.join(dir, 'context.json');
  writeFileSync(contextPath, JSON.stringify({
    schema_version: '1.0',
    platform: 'web',
    completeness: 'partial',
    frameworks: [{ name: 'drupal', version: '11.1.0', version_status: 'installed' }],
  }));

  try {
    const result = run([
      '--canonical', canonical,
      '--component', 'dialog',
      '--rule', 'aria-dialog-name',
      '--context', contextPath,
      '--json',
    ]);
    let report = null;
    try { report = JSON.parse(result.stdout); } catch { report = null; }
    const pattern = report?.results?.find((item) => item.id === 'dialogs');
    check('integration lookup exits 0', result.status === 0, `exit ${result.status}`);
    check('integration lookup finds the dialogs pattern', Boolean(pattern));
    check(
      'integration lookup exposes the Drupal option',
      Boolean(pattern?.repair_options?.some((option) => option.id === 'drupal-dialog-api')),
    );
    check('integration lookup reports the catalogue version', report?.catalogueVersion === '1.0');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} else {
  check('integration lookup skipped (no canonical checkout available)', true);
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} repair-lookup tests failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} repair-lookup tests passed.`);
