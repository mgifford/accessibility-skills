#!/usr/bin/env node
// Tests for evidence-level handling in the review-response parser.

import assert from 'node:assert/strict';
import test from 'node:test';
import { validateFinding } from '../scripts/lib/review-response.mjs';

const base = {
  selector: 'button.save',
  criterion: '4.1.2',
  issue: 'The icon-only button has no accessible name.',
  impact: 'A screen-reader user hears only button.',
  fix: 'Add visible text or an aria-label.',
};

test('accepts evidence.level from an object and keeps the canonical id', () => {
  const result = validateFinding({
    ...base,
    type: 'confirmed-source',
    evidence: { basis: 'source', level: 'static', detail: 'svg only' },
  });
  assert.equal(result.normalized.evidenceLevel, 'static');
  assert.deepEqual(result.warnings.filter((warning) => warning.code === 'evidence-overclaim'), []);
});

test('accepts a top-level evidenceLevel alias', () => {
  const result = validateFinding({
    ...base,
    type: 'confirmed-rendered',
    evidenceLevel: 'browser',
  });
  assert.equal(result.normalized.evidenceLevel, 'reproduced');
});

test('flags a source finding that claims a reproduced level', () => {
  const result = validateFinding({
    ...base,
    type: 'confirmed-source',
    evidence: { basis: 'source', level: 'reproduced' },
  });
  assert.ok(result.warnings.some((warning) => warning.code === 'evidence-overclaim'));
});

test('flags a suspected finding that claims human verification', () => {
  const result = validateFinding({
    ...base,
    type: 'suspected',
    evidence: { basis: 'inference', level: 'human-verified' },
  });
  assert.ok(result.warnings.some((warning) => warning.code === 'evidence-overclaim'));
});

test('flags a rendered finding that claims assistive-technology testing', () => {
  const result = validateFinding({
    ...base,
    type: 'confirmed-rendered',
    evidence: { basis: 'rendered', level: 'assistive-technology' },
  });
  assert.ok(result.warnings.some((warning) => warning.code === 'evidence-overclaim'));
});

test('reports an unknown level without rejecting the finding', () => {
  const result = validateFinding({
    ...base,
    type: 'confirmed-source',
    evidence: { basis: 'source', level: 'probably-fine' },
  });
  assert.equal(result.normalized.evidenceLevel, null);
  assert.ok(result.warnings.some((warning) => warning.code === 'unknown-evidence-level'));
  assert.equal(result.valid, true);
});
