#!/usr/bin/env node
// Tests for manual testing guide validation.

import assert from 'node:assert/strict';
import test from 'node:test';
import { validateManualGuides, validateManualGuide } from '../scripts/lib/manual-guides.mjs';

test('the repository manual guides validate', () => {
  assert.deepEqual(validateManualGuides(), []);
});

test('a guide without evidence or with a conformance claim is rejected', () => {
  const text = `# Guide\n\nStatus: proposed procedures. This is not a completed assessment.\n\n## Roles\n\n- Tester\n\n<a id="one"></a>\n## One\n\n**What:** x\n\n**Why:** y\n\n**Preconditions:** z\n\n**Steps:** 1\n\n**Expected:** ok\n\n**Limitations:** none\n\nThe page is WCAG 2.2 AA conformant.`;
  const issues = validateManualGuide(text, { name: 'test.md' });
  const codes = new Set(issues.map((issue) => issue.code));
  assert.ok(codes.has('field'));
  assert.ok(codes.has('claim'));
});
