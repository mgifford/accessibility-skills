#!/usr/bin/env node
// Tests for the guidance-ablation definition layer.

import assert from 'node:assert/strict';
import test from 'node:test';
import { loadGuidanceAblation, validateGuidanceAblation } from '../scripts/lib/guidance-ablation.mjs';
import { loadEngineering } from '../scripts/lib/engineering-evals.mjs';

const definition = loadGuidanceAblation();
const { expectations } = loadEngineering();
const expectationIds = new Set(expectations.expectations.map((item) => item.id));

test('the repository guidance-ablation definition validates', () => {
  assert.deepEqual(validateGuidanceAblation(definition, { expectationIds }), []);
  assert.equal(definition.groups.length, 8);
  assert.ok(definition.groups.every((group) => group.status === 'untested'));
});

test('unknown expectations, missing files and duplicate ids are rejected', () => {
  const bad = JSON.parse(JSON.stringify(definition));
  bad.groups[0].expectationRefs = ['does.not.exist'];
  bad.groups[0].instructionRefs = ['skills/not-a-skill/SKILL.md'];
  bad.groups[1].id = bad.groups[0].id;
  const issues = validateGuidanceAblation(bad, { expectationIds });
  const codes = new Set(issues.map((issue) => issue.code));
  assert.ok(codes.has('expectation'));
  assert.ok(codes.has('instruction-missing'));
  assert.ok(codes.has('duplicate'));
});
