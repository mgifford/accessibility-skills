#!/usr/bin/env node
// Build a model capability profile from normalized scenario run records.
//
// Input is a JSON document with model, harness, methodologyVersion, evaluatedAt
// and runs. Each run has scenario, condition and assertions (requirementId +
// status). The output has no aggregate score.
//
// Usage:
//   node scripts/build-model-profile.mjs --input runs.json --out profile.json

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
if (args.includes('--help') || args.includes('-h') || !arg('--input')) {
  console.log(`Usage: node scripts/build-model-profile.mjs --input runs.json [--out profile.json]

Input shape:
{
  "model": {"id": "...", "version": "...", "provider": "..."},
  "harness": {"name": "...", "version": "..."},
  "methodologyVersion": "1.0.0",
  "evaluatedAt": "YYYY-MM-DD",
  "runs": [{"scenario": "...", "condition": "...", "assertions": [{"requirementId": "...", "status": "passed"}]}]
}

The profile reports counts per capability and condition. It has no aggregate score.`);
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const input = JSON.parse(readFileSync(path.resolve(arg('--input')), 'utf8'));
const allowed = new Set(['passed', 'failed', 'not-tested', 'not-applicable', 'inconclusive', 'execution-error']);
const groups = new Map();
const scenariosByCapability = new Map();

for (const run of input.runs ?? []) {
  for (const assertion of run.assertions ?? []) {
    if (!allowed.has(assertion.status)) throw new Error(`Unknown status: ${assertion.status}`);
    const key = `${assertion.requirementId}::${run.condition}`;
    if (!groups.has(key)) {
      groups.set(key, {
        id: assertion.requirementId,
        condition: run.condition,
        passed: 0,
        failed: 0,
        notTested: 0,
        notApplicable: 0,
        inconclusive: 0,
        executionError: 0,
      });
    }
    const entry = groups.get(key);
    if (assertion.status === 'passed') entry.passed += 1;
    else if (assertion.status === 'failed') entry.failed += 1;
    else if (assertion.status === 'not-applicable') entry.notApplicable += 1;
    else if (assertion.status === 'inconclusive') entry.inconclusive += 1;
    else if (assertion.status === 'execution-error') entry.executionError += 1;
    else entry.notTested += 1;

    const scenarios = scenariosByCapability.get(key) ?? new Set();
    scenarios.add(run.scenario);
    scenariosByCapability.set(key, scenarios);
  }
}

const capabilities = [...groups.values()].map((entry) => {
  const scenarioCount = scenariosByCapability.get(`${entry.id}::${entry.condition}`)?.size ?? 0;
  const executed = entry.passed + entry.failed;
  return {
    ...entry,
    scenarioCount,
    evidenceStatus: executed === 0 ? 'untested' : (scenarioCount > 1 ? 'preliminary' : 'preliminary'),
    limitations: executed === 0 ? ['No executed assertion for this capability.'] : [],
  };
}).sort((a, b) => a.id.localeCompare(b.id) || a.condition.localeCompare(b.condition));

const profile = {
  schemaVersion: '1.0.0',
  illustrative: false,
  model: input.model,
  harness: input.harness,
  methodologyVersion: input.methodologyVersion,
  evaluatedAt: input.evaluatedAt,
  capabilities,
  limitations: input.limitations ?? [
    'Counts are per recorded run, not a statistical estimate.',
    'Results apply only to the recorded model, harness, scenario and environment.',
    'No aggregate accessibility score is computed.',
  ],
};

if (arg('--out')) {
  writeFileSync(path.resolve(arg('--out')), `${JSON.stringify(profile, null, 2)}\n`);
  console.log(`Wrote ${arg('--out')}`);
} else {
  console.log(JSON.stringify(profile, null, 2));
}
