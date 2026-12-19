#!/usr/bin/env node
// Tests for the evidence-level vocabulary and evaluation-record validator.
//
// These are deterministic. They do not call a model and do not run a browser.

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  summarizeEvidence,
  validateClaim,
  validateEvaluationRecord,
  validateRemediation,
  validateTest,
} from '../scripts/lib/evidence-levels.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function reproducedClaim(overrides = {}) {
  return {
    id: 'focus-not-restored',
    statement: 'Closing the dialog with Escape leaves focus on the document body.',
    level: 'reproduced',
    evidence: {
      startState: 'dialog open, close button focused',
      interaction: 'press Escape',
      expected: 'focus returns to the Open settings button',
      actual: 'activeElement is body',
      environment: { browser: 'Chromium', version: 'Playwright 1.65.2' },
      requirement: 'WCAG 2.2 SC 2.4.3',
      userImpact: 'A keyboard user restarts navigation from the top of the page.',
      limitations: ['One browser; no screen reader.'],
    },
    ...overrides,
  };
}

function validRecord(overrides = {}) {
  return {
    schemaVersion: '1',
    id: 'dialog-focus-2026-12-09',
    scenario: 'dialog focus restoration',
    revisions: { start: 'b487e3c80cc24ade85fed2da343e4f9292255a2c', dirty: false },
    provenance: { producer: 'test', generatedAt: '2026-12-09', sources: [] },
    conditions: ['A'],
    claims: [reproducedClaim()],
    tests: [{
      id: 'dialog-focus-regression',
      type: 'browser',
      status: 'passed',
      command: 'node tests/test-dialog-focus.mjs',
      environment: { browser: 'Chromium', version: 'Playwright 1.65.2' },
    }],
    remediations: [{
      id: 'restore-focus',
      status: 'tested',
      decision: 'repair',
      description: 'Restore focus to the trigger after close.',
      testId: 'dialog-focus-regression',
      environment: { browser: 'Chromium', version: 'Playwright 1.65.2' },
      result: 'passed',
    }],
    limitations: ['Fixture only.'],
    ...overrides,
  };
}

test('a supported reproduced claim and tested remediation validate', () => {
  assert.deepEqual(validateEvaluationRecord(validRecord()), []);
});

test('a reproduced claim without an interaction is rejected', () => {
  const record = validRecord();
  delete record.claims[0].evidence.interaction;
  const issues = validateEvaluationRecord(record);
  assert.ok(issues.some((issue) => issue.code === 'missing-evidence' && issue.path.endsWith('interaction')));
});

test('a static claim must not use reproduced wording', () => {
  const issues = validateClaim({
    id: 'c1',
    statement: 'The dialog focus bug is reproduced in Chromium.',
    level: 'static',
    evidence: { location: 'dialog.js:42', inspected: 'source read' },
  });
  assert.ok(issues.some((issue) => issue.code === 'wording-stronger-than-evidence'));
});

test('an automated claim keeps its tool scope and version', () => {
  const issues = validateClaim({
    id: 'c1',
    statement: 'axe-core reports an unnamed dialog.',
    level: 'automated',
    evidence: {
      tool: 'axe-core',
      toolVersion: '4.10.2',
      ruleIds: ['aria-dialog-name'],
      scope: 'one fixture, dialog open',
      result: 'one violation',
      limitations: ['One rule, one page state.'],
    },
  });
  assert.deepEqual(issues, []);
});

test('an AI reviewer cannot be a human verification', () => {
  const issues = validateClaim({
    id: 'c1',
    statement: 'A reviewer confirmed the defect.',
    level: 'human-verified',
    evidence: {
      reviewer: { type: 'ai', name: 'critic-agent' },
      method: 'cold read',
      date: '2026-12-09',
      record: 'review.md',
      limitations: [],
    },
  });
  assert.ok(issues.some((issue) => issue.code === 'non-human-verification'));
});

test('a tested remediation cannot cite a failed test', () => {
  const issues = validateRemediation({
    id: 'r1',
    status: 'tested',
    description: 'Fix',
    testId: 't1',
    environment: { browser: 'Chromium' },
    result: 'passed',
  }, {
    tests: [{ id: 't1', type: 'browser', status: 'failed' }],
  });
  assert.ok(issues.some((issue) => issue.code === 'test-not-passed'));
});

test('an AI cannot independently reproduce a remediation', () => {
  const issues = validateRemediation({
    id: 'r1',
    status: 'independently-reproduced',
    reproducedBy: { type: 'ai', name: 'review-agent' },
    testId: 't1',
    environment: { browser: 'Chromium' },
    evidence: 'review.md',
    limitations: [],
  }, {
    tests: [{ id: 't1', type: 'browser', status: 'passed' }],
  });
  assert.ok(issues.some((issue) => issue.code === 'ai-not-independent'));
});

test('a mutation that did not run is not test sensitivity', () => {
  const issues = validateTest({
    id: 't1',
    type: 'browser',
    status: 'passed',
    mutation: {
      intendedDefect: 'focus is not restored',
      run: false,
      detected: false,
    },
  });
  assert.ok(issues.some((issue) => issue.code === 'mutation-not-run'));
});

test('a surviving mutation is recorded as a test gap, not rejected', () => {
  const issues = validateTest({
    id: 't1',
    type: 'browser',
    status: 'passed',
    mutation: {
      intendedDefect: 'focus is not restored',
      run: true,
      detected: false,
    },
  });
  assert.deepEqual(issues, []);
});

test('an unexecuted test is counted separately from a pass', () => {
  const record = validRecord({
    tests: [
      { id: 't1', type: 'browser', status: 'passed' },
      { id: 't2', type: 'assistive-technology', status: 'not-run', reason: 'no AT available' },
    ],
    remediations: [],
  });
  const summary = summarizeEvidence(record);
  assert.equal(summary.executed, 1);
  assert.equal(summary.unexecuted, 1);
  assert.equal(summary.testsByStatus.passed, 1);
  assert.equal(summary.testsByStatus['not-run'], 1);
});

test('duplicate claim ids are rejected', () => {
  const record = validRecord();
  record.claims.push({ ...record.claims[0] });
  const issues = validateEvaluationRecord(record);
  assert.ok(issues.some((issue) => issue.code === 'duplicate-id'));
});

test('the CLI accepts a valid record and rejects an unsupported one', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'evidence-record-'));
  try {
    const good = path.join(dir, 'good.json');
    const bad = path.join(dir, 'bad.json');
    writeFileSync(good, `${JSON.stringify(validRecord(), null, 2)}\n`);

    const badRecord = validRecord();
    badRecord.claims[0].level = 'human-verified';
    badRecord.claims[0].evidence = {
      reviewer: { type: 'ai', name: 'critic-agent' },
      method: 'cold read',
      date: '2026-12-09',
      record: 'review.md',
      limitations: [],
    };
    writeFileSync(bad, `${JSON.stringify(badRecord, null, 2)}\n`);

    const goodResult = spawnSync(process.execPath, ['scripts/validate-evidence-record.mjs', good], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(goodResult.status, 0, goodResult.stderr);
    assert.match(goodResult.stdout, /valid/);

    const badResult = spawnSync(process.execPath, ['scripts/validate-evidence-record.mjs', bad], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(badResult.status, 1);
    assert.match(badResult.stderr, /non-human-verification/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
