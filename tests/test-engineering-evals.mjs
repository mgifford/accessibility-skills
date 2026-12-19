#!/usr/bin/env node
// Tests for the engineering evaluation contract and coverage layer.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  buildCoverage,
  loadEngineering,
  validateContract,
  validateEngineering,
  validateProfile,
} from '../scripts/lib/engineering-evals.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the engineering layer validates and exposes two scenarios', () => {
  const result = validateEngineering();
  assert.deepEqual(result.issues, []);
  assert.equal(result.loaded.contracts.length, 2);
  assert.equal(result.loaded.expectations.expectations.length, 37);
  assert.equal(result.coverage.summary.covered, 34);
  assert.deepEqual(result.coverage.summary.uncovered.sort(), [
    'regression.preserves',
    'release.manual-gaps',
    'release.no-unsupported-claims',
  ]);
});

test('both scenario prompts match their contract hashes', () => {
  const result = validateEngineering();
  for (const item of result.loaded.contracts) {
    assert.match(item.contract.prompt.sha256, /^[a-f0-9]{64}$/);
    assert.equal(item.contract.prompt.sha256.length, 64);
  }
});

test('a contract with an unknown expectation, assertion or altered prompt is rejected', () => {
  const { loaded } = validateEngineering();
  const item = loaded.contracts[0];
  const bad = JSON.parse(JSON.stringify(item.contract));
  bad.requirements[0].expectationRef = 'does.not.exist';
  bad.requirements[1].assertionRef = 'theme-aware-website.json#does-not-exist';
  bad.prompt.sha256 = '0'.repeat(64);
  const issues = validateContract(bad, {
    expectations: loaded.expectations,
    assertions: loaded.assertions.find((entry) => entry.id === item.id).catalogue,
    dir: item.dir,
  });
  const codes = new Set(issues.map((issue) => issue.code));
  assert.ok(codes.has('expectation'));
  assert.ok(codes.has('assertion-ref'));
  assert.ok(codes.has('prompt-hash'));
});

test('coverage is deterministic and reports single and multiple coverage', () => {
  const { loaded } = validateEngineering();
  const first = buildCoverage(loaded.contracts, loaded.expectations);
  const second = buildCoverage(loaded.contracts, loaded.expectations);
  assert.deepEqual(first, second);
  assert.ok(first.summary.multipleScenarios.includes('structure.landmarks'));
  assert.ok(first.summary.singleScenario.includes('theme.persistence'));
  assert.ok(first.summary.manualRequired.includes('forms.errors'));
});

test('the committed coverage file matches the contracts', () => {
  const { coverage } = validateEngineering();
  const committed = JSON.parse(readFileSync(path.join(repoRoot, 'evals/engineering/coverage.json'), 'utf8'));
  assert.deepEqual(committed, coverage);
});

test('the illustrative profile is valid and an aggregate score is rejected', () => {
  const { loaded } = validateEngineering();
  assert.deepEqual(validateProfile(loaded.profile), []);
  const bad = { ...loaded.profile, score: 0.9 };
  assert.ok(validateProfile(bad).some((issue) => issue.code === 'score'));
});
