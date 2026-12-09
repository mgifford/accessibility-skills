#!/usr/bin/env node
// Score one saved review response against the authoritative review key.
//
// Usage:
//   node scripts/score-review.mjs --response FILE --fixture check-answers-defective
//   node scripts/score-review.mjs --response FILE --fixture check-answers-clean --render
//
// The scorer prints structured JSON on stdout. It does not call a model.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadWcagRegistry,
  parseReviewResponse,
  validateReviewResponse,
} from './lib/review-response.mjs';
import { scoreReview } from './lib/review-scoring.mjs';
import { createFixtureEvidence, verifyClaim } from './lib/review-evidence.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const has = (name) => args.includes(name);

if (has('--help') || has('-h')) {
  console.log(`Usage: node scripts/score-review.mjs --response FILE --fixture check-answers-defective|check-answers-clean [options]

Options:
  --response FILE            Response to score (required)
  --fixture ID               Fixture key (default: check-answers-defective)
  --key FILE                 Answer key (default: evals/review/key.json)
  --render                   Resolve selectors and verify claims in Chromium
  --execution-status STATUS  ok | provider-failure | unavailable
  --claims FILE              Precomputed claim-verification records (JSON)
  --help                     Show this help

A provider failure is reported as unavailable, never as zero accessibility
quality. --render reads the fixture in Chromium and uses its accessibility tree;
it is not a WCAG conformance test.`);
  process.exit(0);
}

const responsePath = arg('--response');
const fixtureId = arg('--fixture', 'check-answers-defective');
const keyPath = arg('--key', path.join(repoRoot, 'evals/review/key.json'));
const executionStatus = arg('--execution-status', 'ok');
const claimsPath = arg('--claims');
const render = has('--render');

if (!responsePath) {
  console.error('Usage: node scripts/score-review.mjs --response FILE --fixture check-answers-defective|check-answers-clean');
  process.exit(2);
}

const key = JSON.parse(readFileSync(path.resolve(repoRoot, keyPath), 'utf8'));
const fixture = key.fixtures?.[fixtureId];
if (!fixture) {
  console.error(`Unknown fixture: ${fixtureId}`);
  process.exit(2);
}

const source = readFileSync(path.resolve(repoRoot, responsePath), 'utf8');
const wcagRegistry = loadWcagRegistry(path.resolve(repoRoot, 'evals/review', key.wcagRegistry ?? 'wcag22-criteria.json'));

let claims = null;
if (claimsPath) {
  const records = JSON.parse(readFileSync(path.resolve(repoRoot, claimsPath), 'utf8'));
  const list = Array.isArray(records) ? records : records.claims ?? [];
  claims = new Map(list.map((record) => [record.claim?.finding, record]));
}

let evidence = null;
let resolver = null;
try {
  if (render) {
    const parsed = parseReviewResponse(source, { executionStatus });
    const validation = validateReviewResponse(parsed, { wcagRegistry });
    evidence = await createFixtureEvidence(path.join(repoRoot, 'evals/review', fixture.file));
    claims = new Map();
    for (const finding of validation.validFindings) {
      claims.set(finding.normalized.index, await verifyClaim(finding.normalized, evidence));
    }
    const selectors = [
      ...validation.validFindings.map((finding) => finding.normalized.selector),
      ...(fixture.defectFamilies ?? []).flatMap((family) => (family.occurrences ?? []).map((occurrence) => occurrence.selector)),
      ...(fixture.nonDefects ?? []).map((item) => item.selector),
      ...(fixture.outsideKeyFindings ?? []).map((item) => item.selector),
    ];
    resolver = await evidence.buildResolver(selectors);
  }

  const result = scoreReview({
    source,
    fixtureId,
    key,
    executionStatus,
    wcagRegistry,
    claims,
    resolver,
  });
  result.evidenceMode = render ? 'rendered' : (claimsPath ? 'precomputed-claims' : 'static');
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (evidence) await evidence.close();
}
