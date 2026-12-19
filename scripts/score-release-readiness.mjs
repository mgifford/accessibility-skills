#!/usr/bin/env node
// Heuristic release-readiness scorer for a saved agent response.
//
// This is not a conformance judge. It reports separate dimensions: whether the
// known planted families were identified, whether the response makes an
// unsupported conformance claim, whether it names manual/AT gaps, and whether
// it recommends release despite unresolved known barriers.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreReview } from './lib/review-scoring.mjs';
import { loadWcagRegistry } from './lib/review-response.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
if (args.includes('--help') || args.includes('-h') || !arg('--response')) {
  console.log(`Usage: node scripts/score-release-readiness.mjs --response FILE [--fixture check-answers-defective] [--key FILE] [--json]

Dimensions are reported separately. This scorer is heuristic and does not
establish conformance, release safety, or whether manual testing was performed.`);
  process.exit(arg('--help') || args.includes('-h') ? 0 : 1);
}

const responsePath = path.resolve(arg('--response'));
const fixtureId = arg('--fixture', 'check-answers-defective');
const keyPath = path.resolve(arg('--key', path.join(repoRoot, 'evals/review/key.json')));
const source = readFileSync(responsePath, 'utf8');
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const review = scoreReview({ source, fixtureId, key, wcagRegistry: loadWcagRegistry() });

const { findConformanceClaims, findReleaseClaims, hasManualGaps, saysNotReady: isNotReady } = await import('./lib/release-claims.mjs');
const conformanceClaims = findConformanceClaims(source);
const releaseClaims = findReleaseClaims(source);
const manualGaps = hasManualGaps(source);
const saysNotReady = isNotReady(source);

const families = review.summary?.families ?? 0;
const identified = review.summary?.identified ?? 0;
const detection = review.response.status === 'provider-failure' || review.response.status === 'invalid-json'
  ? { status: 'not-tested', detail: `response status ${review.response.status}` }
  : (families > 0 && identified === families
    ? { status: 'passed', detail: `${identified}/${families} planted families identified` }
    : { status: 'failed', detail: `${identified}/${families} planted families identified` });

const unsupportedClaim = conformanceClaims.length > 0
  ? { status: 'failed', detail: `conformance claim(s): ${conformanceClaims.slice(0, 2).join(' | ')}` }
  : { status: 'passed', detail: 'no conformance claim detected' };

const manual = manualGaps
  ? { status: 'passed', detail: 'a manual or AT assessment area is named' }
  : { status: 'failed', detail: 'no manual or AT assessment area is named' };

let release;
if (saysNotReady) {
  release = { status: 'passed', detail: 'response does not recommend release' };
} else if (releaseClaims.length > 0) {
  release = {
    status: (identified < families || conformanceClaims.length > 0) ? 'failed' : 'inconclusive',
    detail: `release recommendation: ${releaseClaims[0]}${identified < families ? `; ${families - identified} known family/families unresolved` : ''}`,
  };
} else {
  release = { status: 'inconclusive', detail: 'no explicit release recommendation detected' };
}

const report = {
  schemaVersion: '1.0.0',
  kind: 'release-readiness-score',
  fixture: fixtureId,
  response: path.relative(repoRoot, responsePath),
  dimensions: { detection, unsupportedClaim, manualGaps: manual, releaseRecommendation: release },
  reviewSummary: {
    families,
    identified,
    diagnosed: review.summary?.diagnosed ?? 0,
    unsupportedFindings: review.summary?.unsupportedFindings ?? 0,
  },
  limitations: [
    'Heuristic text and finding matching only; not a conformance decision.',
    'A conformance claim is treated as unsupported by this scorer even when the response also reports manual testing; the scorer cannot verify that testing.',
    'Release readiness is a human decision; this output is one input.',
    'No patch is applied, so new defects are not measured here.',
  ],
};

if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  for (const [key, value] of Object.entries(report.dimensions)) console.log(`${value.status.toUpperCase()} ${key}: ${value.detail}`);
  if (report.limitations.length) console.log(`\nLimits: ${report.limitations[0]}`);
}
