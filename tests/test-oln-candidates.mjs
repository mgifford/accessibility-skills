#!/usr/bin/env node
// Validate staged OLN candidate records.
//
// These checks enforce the staging rules, not OLN's full publication schema.
// OLN's own review process remains authoritative.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidateDir = path.join(repoRoot, 'evals', 'collaboration', 'oln-candidates');
const files = readdirSync(candidateDir).filter((file) => file.endsWith('.json'));
const privateTerms = [
  'CivicActions',
  'drupal-ai-sprint-kit',
  'a83f68c',
  'contributions/.kit',
  'reviewers/secondary-reviewer',
];

const records = files.map((file) => ({
  file,
  record: JSON.parse(readFileSync(path.join(candidateDir, file), 'utf8')),
  text: readFileSync(path.join(candidateDir, file), 'utf8'),
}));

test('candidate records are present', () => {
  assert.ok(records.length >= 2);
});

test('each candidate has the staging fields and is not approved', () => {
  for (const { file, record } of records) {
    for (const field of ['id', 'type', 'title', 'summary', 'notes', 'topics', 'review_status', 'captured_at', 'verification', 'claims', 'sources', 'needs_review']) {
      assert.ok(record[field] !== undefined, `${file} is missing ${field}`);
    }
    assert.equal(record.review_status, 'pending', `${file} must be pending`);
    assert.equal(record.needs_review, true, `${file} must need review`);
    assert.ok(Array.isArray(record.claims) && record.claims.length > 0, `${file} needs claims`);
    assert.ok(Array.isArray(record.sources) && record.sources.length > 0, `${file} needs sources`);
    for (const source of record.sources) {
      assert.match(source.url, /^https:\/\//, `${file} source URL must be public HTTPS`);
      assert.ok(source.revision, `${file} source needs a revision`);
    }
  }
});

test('a question candidate carries its open status', () => {
  for (const { file, record } of records) {
    if (record.type === 'question') {
      assert.equal(record.question_status, 'open', `${file} must record an open question`);
    }
  }
});

test('candidates contain no private or local-only references', () => {
  for (const { file, text } of records) {
    for (const term of privateTerms) {
      assert.ok(!text.includes(term), `${file} contains private term: ${term}`);
    }
    assert.ok(!/\/Users\/|\/home\/|file:\/\//.test(text), `${file} contains a local path`);
  }
});

test('verification notes do not turn an unverified draft into a finding', () => {
  for (const { file, record } of records) {
    assert.equal(record.verification, 'unverified', `${file} must stay unverified until reviewed`);
    assert.ok(record.verification_note?.length > 20, `${file} needs a verification note`);
    assert.ok(record.assisted_by?.some((item) => item.tool === 'DeepSeek Harness'), `${file} must record AI assistance`);
  }
});
