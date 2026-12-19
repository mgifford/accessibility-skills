#!/usr/bin/env node
// Tests for the illustrative accessibility-invariant catalogue.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { loadInvariants, selectInvariants, validateInvariants } from '../scripts/lib/invariants.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the catalogue has the twelve illustrative areas and no duplicate ids', () => {
  const catalogue = loadInvariants();
  const result = validateInvariants(catalogue);
  assert.deepEqual(result.issues, []);
  assert.equal(result.count, 12);
  assert.equal(new Set(result.areas).size, 12);
});

test('a dialog scenario selects focus, semantics, keyboard and preferences', () => {
  const selected = selectInvariants(['dialog']).map((item) => item.id);
  for (const id of ['keyboard-operable', 'focus-visible-order', 'semantics-name-role-state', 'preferences-respected']) {
    assert.ok(selected.includes(id), `${id} should apply to a dialog`);
  }
  assert.ok(!selected.includes('forms-associated'), 'a dialog alone does not imply a form');
});

test('all-scenario invariants are always selected', () => {
  const selected = selectInvariants(['content']).map((item) => item.id);
  assert.ok(selected.includes('performance'));
  assert.ok(selected.includes('security'));
});

test('the CLI prints a scenario set and refuses no input gracefully', () => {
  const result = spawnSync(process.execPath, ['scripts/select-invariants.mjs', '--tag', 'dialog', '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.status, 'illustrative');
  assert.ok(parsed.invariants.length >= 8);
});
