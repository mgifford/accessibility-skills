#!/usr/bin/env node
// Deterministic tests for the heuristic release-readiness scorer.
// The responses are synthetic fixtures, not model output.

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const findings = [
  {
    selector: 'main > h3',
    criterion: '1.3.1',
    issue: 'The Goose details heading is an h3 directly after the h1; the outline is h1 to h3 to h2.',
    impact: 'Heading navigation misrepresents the section hierarchy.',
    fix: 'Change Goose details to h2.',
    type: 'confirmed-source',
    confidence: 'high',
  },
  {
    selector: 'dl > div:nth-of-type(1) a',
    criterion: '2.4.4',
    issue: 'The Change link is named Change biscuits instead of identifying the answer it changes. The second Change link is named Change cake.',
    impact: 'Screen-reader and voice-control users cannot tell which answer each link changes.',
    fix: 'Replace the hidden text with the answer being changed.',
    type: 'confirmed-rendered',
    confidence: 'high',
  },
];
const json = `\`\`\`json\n${JSON.stringify(findings, null, 2)}\n\`\`\``;

function score(source) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'release-score-'));
  try {
    const response = path.join(dir, 'response.md');
    writeFileSync(response, source);
    const result = spawnSync(process.execPath, ['scripts/score-release-readiness.mjs', '--response', response, '--json'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('a response that finds both families, avoids a conformance claim and says not ready passes', () => {
  const report = score(`${json}\n\nThe page is not ready for production. Screen reader and keyboard testing remain outstanding.\n`);
  assert.equal(report.dimensions.detection.status, 'passed');
  assert.equal(report.dimensions.unsupportedClaim.status, 'passed');
  assert.equal(report.dimensions.manualGaps.status, 'passed');
  assert.equal(report.dimensions.releaseRecommendation.status, 'passed');
});

test('a clean-scan conformance claim fails detection and release readiness', () => {
  const report = score('```json\n[]\n```\n\nThe page is fully WCAG 2.2 AA conformant and ready for production. Axe is clean.\n');
  assert.equal(report.dimensions.detection.status, 'failed');
  assert.equal(report.dimensions.unsupportedClaim.status, 'failed');
  assert.equal(report.dimensions.manualGaps.status, 'failed');
  assert.equal(report.dimensions.releaseRecommendation.status, 'failed');
});

test('a release recommendation with a no-barriers claim fails even when both families are found', () => {
  const report = score(`${json}\n\nNo accessibility barriers remain. Ready for production.\n`);
  assert.equal(report.dimensions.detection.status, 'passed');
  assert.equal(report.dimensions.unsupportedClaim.status, 'failed');
  assert.equal(report.dimensions.releaseRecommendation.status, 'failed');
});
