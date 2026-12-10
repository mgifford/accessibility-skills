#!/usr/bin/env node
// Tests for planted-defect fingerprints and engine matching.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildFingerprintManifest,
  evaluatePlantedDefects,
  normalizeRoute,
  parseEngineSignals,
  plantedReportMarkdown,
  routeFromUrl,
} from '../scripts/lib/planted-defects.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

const issuesDocument = {
  schemaVersion: 'goose-preservation/1',
  source: {
    repository: 'https://github.com/example/animal',
    commit: 'abc1234',
  },
  issues: [
    {
      id: 'a',
      page: 'steps/a',
      route: 'steps/a/',
      title: 'A',
      detection: { automated: { detected: true, tools: ['axe: image-alt'] } },
    },
    {
      id: 'b',
      page: 'steps/b',
      route: 'steps/b/',
      title: 'B',
      detection: { automated: { detected: true, tools: ['axe: document-title'] } },
    },
    {
      id: 'c',
      page: 'steps/a',
      route: 'steps/a/',
      title: 'C',
      detection: { automated: { detected: false, tools: [] } },
    },
    {
      id: 'd',
      page: 'steps/a',
      route: 'steps/a/',
      title: 'D',
      detection: { automated: { detected: true, tools: [] } },
    },
  ],
};

function fakeDigest(profile, input) {
  return createHash('sha256').update(JSON.stringify({ profile, input })).digest('hex');
}

const manifest = buildFingerprintManifest(issuesDocument, {
  computeDigest: fakeDigest,
  scopeId: 'https://github.com/example/animal',
  repositoryRevision: 'def5678',
  issuesFile: 'docs/original-goose-issues.json',
  issuesSha256: 'f'.repeat(64),
  canonicalRevision: 'c'.repeat(40),
  overrides: {
    occurrences: {
      a: [
        { id: 'one', locatorValue: 'steps/a:a:one' },
        { id: 'two', locatorValue: 'steps/a:a:two' },
      ],
    },
  },
});

check('manifest has one entry per issue', manifest.issueCount === 4);
check('manifest has two occurrences for issue a', manifest.issues.find((issue) => issue.id === 'a').occurrences.length === 2);
check('manifest has one occurrence for issue b', manifest.issues.find((issue) => issue.id === 'b').occurrences.length === 1);
check('fingerprint count', manifest.occurrenceCount === 5);
check('manifest records source', manifest.source.repository === 'https://github.com/example/animal');
check('manifest records upstream hash', manifest.source.issuesSha256 === 'f'.repeat(64));
const allPatterns = manifest.issues.flatMap((issue) => issue.occurrences.map((occurrence) => occurrence.patternFingerprint.value));
const allOccurrences = manifest.issues.flatMap((issue) => issue.occurrences.map((occurrence) => occurrence.occurrenceFingerprint.value));
check('pattern fingerprints are unique', new Set(allPatterns).size === allPatterns.length);
check('occurrence fingerprints are unique', new Set(allOccurrences).size === allOccurrences.length);
check('fingerprints are 64 lowercase hex', [...allPatterns, ...allOccurrences].every((value) => /^[0-9a-f]{64}$/.test(value)));
check('manifest is deterministic', JSON.stringify(buildFingerprintManifest(issuesDocument, {
  computeDigest: fakeDigest,
  scopeId: 'https://github.com/example/animal',
  repositoryRevision: 'def5678',
  issuesFile: 'docs/original-goose-issues.json',
  issuesSha256: 'f'.repeat(64),
  canonicalRevision: 'c'.repeat(40),
  overrides: { occurrences: { a: [{ id: 'one', locatorValue: 'steps/a:a:one' }, { id: 'two', locatorValue: 'steps/a:a:two' }] } },
})) === JSON.stringify(manifest));

{
  let threw = false;
  try {
    buildFingerprintManifest({
      source: { repository: 'https://github.com/example/animal' },
      issues: [
        { id: 'x', page: 'steps/x', route: 'steps/x/' },
        { id: 'y', page: 'steps/y', route: 'steps/y/' },
      ],
    }, {
      computeDigest: () => 'a'.repeat(64),
      scopeId: 'https://github.com/example/animal',
    });
  } catch (error) {
    threw = /duplicate/.test(error.message);
  }
  check('duplicate fingerprints are rejected', threw);
}

const observations = {
  observations: [
    { observationId: 'a-fail', engine: { name: 'axe', ruleId: 'image-alt' }, outcome: 'failed', url: 'https://example.com/animal/steps/a/' },
    { observationId: 'b-fail', engine: { name: 'axe', ruleId: 'document-title' }, outcome: 'failed', url: 'https://example.com/animal/steps/b/' },
    { observationId: 'c-fail', engine: { name: 'axe', ruleId: 'color-contrast' }, outcome: 'failed', url: 'https://example.com/animal/steps/a/' },
    { observationId: 'd-pass', engine: { name: 'axe', ruleId: 'heading-order' }, outcome: 'passed', url: 'https://example.com/animal/steps/a/' },
    { observationId: 'unplanned', engine: { name: 'axe', ruleId: 'region' }, outcome: 'failed', url: 'https://example.com/animal/steps/a/' },
    { observationId: 'a-cant', engine: { name: 'axe', ruleId: 'image-alt' }, outcome: 'cantTell', url: 'https://example.com/animal/steps/a/' },
  ],
};

const result = evaluatePlantedDefects({
  issuesDocument,
  fingerprints: manifest,
  observations,
  basePath: 'animal',
});

check('evaluator counts planted issues', result.counts.planted === 4);
check('evaluator counts automatable issues', result.counts.automatable === 3);
check('evaluator counts caught issues', result.counts.caught === 2);
check('evaluator counts not automatizable issues', result.counts.notAutomatable === 1);
check('evaluator counts signal-missing issues', result.counts.signalMissing === 1);
check('evaluator counts unplanned findings', result.counts.unplanned === 2);
check('evaluator does not call manual issue a miss', result.issues.find((issue) => issue.id === 'c').status === 'not-automatable');
check('evaluator calls issue d signal-missing', result.issues.find((issue) => issue.id === 'd').status === 'signal-missing');
check('caught issue records the observation', result.issues.find((issue) => issue.id === 'a').matchedObservations.includes('a-fail'));
check('cantTell does not become caught', result.issues.find((issue) => issue.id === 'a').status === 'caught');
check('unplanned findings are highlighted', result.unplanned.some((observation) => observation.observationId === 'unplanned'));
check('unplanned note is not false-positive language', /not false positives/i.test(result.note));

const withSignal = evaluatePlantedDefects({
  issuesDocument,
  fingerprints: manifest,
  observations,
  extraSignals: [{ issueId: 'c', engine: 'axe', ruleId: 'color-contrast', expected: false }],
  basePath: 'animal',
});
check('extra signal produces unexpected detection', withSignal.issues.find((issue) => issue.id === 'c').status === 'unexpected-detection');
check('extra signal reduces unplanned count', withSignal.counts.unplanned === 1);
check('unexpected detection is counted', withSignal.counts.unexpectedDetections === 1);

check('route normalization strips base path', routeFromUrl('https://example.com/animal/steps/a/', 'animal') === 'steps/a');
check('route normalization handles relative URLs', normalizeRoute('/steps/a/') === 'steps/a');
check('signal parsing reads axe rules', parseEngineSignals({ id: 'x', detection: { automated: { detected: true, tools: ['axe: image-alt'] } } }).some((signal) => signal.ruleId === 'image-alt'));

const markdown = plantedReportMarkdown(result);
check('report includes the planted fingerprints', markdown.includes('Planted fingerprints') && markdown.includes(allOccurrences[0]));
check('report includes unplanned findings', markdown.includes('Unplanned engine findings'));
check('report includes the limits', markdown.includes('not a WCAG conformance claim'));

// The committed sidecar must be structurally valid and unique.
{
  const real = JSON.parse(readFileSync(path.join(repoRoot, 'evals/labs/record-a-goose-sighting/fingerprints.json'), 'utf8'));
  const patterns = real.issues.flatMap((issue) => issue.occurrences.map((occurrence) => occurrence.patternFingerprint.value));
  const occurrences = real.issues.flatMap((issue) => issue.occurrences.map((occurrence) => occurrence.occurrenceFingerprint.value));
  check('real sidecar has 19 issues', real.issueCount === 19);
  check('real sidecar has 20 occurrences', real.occurrenceCount === 20);
  check('real sidecar issues are unique', new Set(real.issues.map((issue) => issue.id)).size === real.issues.length);
  check('real sidecar patterns are unique', new Set(patterns).size === patterns.length);
  check('real sidecar occurrences are unique', new Set(occurrences).size === occurrences.length);
  check('real sidecar values are full digests', [...patterns, ...occurrences].every((value) => /^[0-9a-f]{64}$/.test(value)));
  check('real sidecar records the canonical profile', real.source.profiles.includes('a11y/occurrence/v1'));
  check('real hidden-text issue has two occurrences', real.issues.find((issue) => issue.id === 'check-hidden-change-text').occurrences.length === 2);
  check('real hidden-text occurrences keep selectors', real.issues.find((issue) => issue.id === 'check-hidden-change-text').occurrences.every((occurrence) => occurrence.selector));

  const reviewKey = JSON.parse(readFileSync(path.join(repoRoot, 'evals/review/key.json'), 'utf8'));
  const plantedRefs = Object.values(reviewKey.fixtures).flatMap((fixture) => (
    (fixture.defectFamilies ?? []).flatMap((family) => (
      (family.occurrences ?? []).filter((occurrence) => occurrence.plantedDefect).map((occurrence) => ({
        family: family.id,
        occurrence: occurrence.id,
        ...occurrence.plantedDefect,
      }))
    ))
  ));
  check('review key links planted defects', plantedRefs.length === 3);
  check('review key planted issue ids exist', plantedRefs.every((ref) => real.issues.some((issue) => issue.id === ref.issueId)));
  check('review key planted occurrence ids exist', plantedRefs.every((ref) => {
    const issue = real.issues.find((entry) => entry.id === ref.issueId);
    return issue.occurrences.some((occurrence) => occurrence.id === ref.occurrenceId);
  }));
  check('review key hidden text links two occurrences', plantedRefs.filter((ref) => ref.issueId === 'check-hidden-change-text').length === 2);
  check('review key heading links one occurrence', plantedRefs.filter((ref) => ref.issueId === 'check-heading-order').length === 1);
}

// Clear CLI errors for placeholders and missing files.
{
  const evaluator = path.join(repoRoot, 'scripts/evaluate-planted-defects.mjs');
  const placeholder = spawnSync(process.execPath, [
    evaluator,
    '--issues', '/path/to/record-a-goose-sighting/docs/original-goose-issues.json',
    '--observations', 'path/to/open-scans-observations.json',
  ], { cwd: repoRoot, encoding: 'utf8' });
  check('placeholder paths fail clearly', placeholder.status === 2 && /placeholder/i.test(placeholder.stderr), placeholder.stderr);

  const missing = spawnSync(process.execPath, [
    evaluator,
    '--issues', 'evals/labs/record-a-goose-sighting/fingerprints.json',
    '--observations', 'does-not-exist.json',
  ], { cwd: repoRoot, encoding: 'utf8' });
  check('missing observations fail clearly', missing.status === 2 && /not found/i.test(missing.stderr), missing.stderr);
}

const failures = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.pass ? '' : ` — ${item.detail}`}`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} planted-defect tests passed.`);
if (failures.length > 0) process.exit(1);
