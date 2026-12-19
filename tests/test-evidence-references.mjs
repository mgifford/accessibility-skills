#!/usr/bin/env node
// Tests for reference-only cross-project evidence validation.

import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEvidenceReferences, validateEvidenceReferences } from '../scripts/lib/evidence-references.mjs';

const document = loadEvidenceReferences();

test('the example evidence references validate', () => {
  assert.deepEqual(validateEvidenceReferences(document), []);
  assert.equal(document.references.length, 6);
});

test('unknown producers, bad revisions, embedded evidence and missing limitations are rejected', () => {
  const bad = JSON.parse(JSON.stringify(document));
  bad.references[0].producer = 'example/unknown';
  bad.references[1].revision = 'main';
  bad.references[2].report = { embedded: true };
  delete bad.references[3].limitations;
  const issues = validateEvidenceReferences(bad);
  const codes = new Set(issues.map((issue) => issue.code));
  assert.ok(codes.has('producer'));
  assert.ok(codes.has('revision'));
  assert.ok(codes.has('embedded-evidence'));
  assert.ok(codes.has('limitations'));
});
