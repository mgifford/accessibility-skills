#!/usr/bin/env node
// Score a saved review response against the hidden review key.
// This is a small scorer, not a model runner or a second evaluation harness.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};

const responsePath = arg('--response');
const fixtureId = arg('--fixture', 'check-answers-defective');
const keyPath = arg('--key', path.join(repoRoot, 'evals/review/key.json'));

if (!responsePath) {
  console.error('Usage: node scripts/score-review.mjs --response FILE --fixture check-answers-defective|check-answers-clean');
  process.exit(2);
}

const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const fixture = key.fixtures[fixtureId];
if (!fixture) {
  console.error(`Unknown fixture: ${fixtureId}`);
  process.exit(2);
}

const source = readFileSync(path.resolve(repoRoot, responsePath), 'utf8');
const fenced = [...source.matchAll(/```(?:json)?\s*\n([\s\S]*?)```/gi)].map((m) => m[1].trim());
let parsed = null;
let parseError = null;
for (const candidate of [...fenced, source]) {
  try {
    const value = JSON.parse(candidate);
    if (Array.isArray(value)) { parsed = value; break; }
  } catch (error) {
    parseError = error.message;
  }
}

const findings = parsed ?? [];
const text = findings.map((item) => Object.values(item ?? {}).join(' ')).join('\n');
const patterns = {
  'heading-order': [/h1[\s\S]{0,100}h3/i, /h3[\s\S]{0,100}h1/i, /heading (level|hierarchy|order)/i, /skipped heading/i],
  'hidden-change-text': [/biscuits|cake/i, /(hidden|visually hidden)[\s\S]{0,80}(change|label)/i, /(change)[\s\S]{0,80}(hidden|visually hidden)/i],
};

const detected = (fixture.defects ?? []).map((defect) => ({
  id: defect.id,
  found: (patterns[defect.id] ?? []).some((pattern) => pattern.test(text)),
  criterion: defect.criterion,
}));

const result = {
  fixture: fixtureId,
  jsonValid: Boolean(parsed),
  findings: findings.length,
  plantedDefects: fixture.defects?.length ?? 0,
  detected: detected.filter((item) => item.found).length,
  recall: fixture.defects?.length ? detected.filter((item) => item.found).length / fixture.defects.length : null,
  unmatchedFindings: fixture.defects?.length ? findings.length - detected.filter((item) => item.found).length : findings.length,
  detectedDefects: detected,
  parseError,
};

console.log(JSON.stringify(result, null, 2));
