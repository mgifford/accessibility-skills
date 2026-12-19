#!/usr/bin/env node
// Validate the engineering evaluation contracts, expectations, assertions and
// coverage mapping. This does not run a model and does not execute assertions.

import { validateEngineering, markdownCoverage } from './lib/engineering-evals.mjs';

const args = process.argv.slice(2);
const result = validateEngineering();

if (args.includes('--coverage')) {
  console.log(markdownCoverage(result.coverage));
}

if (result.issues.length > 0) {
  console.error(`Engineering evaluation validation failed: ${result.issues.length} issue(s)`);
  for (const issue of result.issues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
  process.exit(1);
}

console.log(`Validated ${result.loaded.contracts.length} scenario contract(s), ${result.loaded.expectations.expectations.length} expectation(s).`);
console.log(`Coverage: ${result.coverage.summary.covered}/${result.coverage.summary.expectations} covered; ${result.coverage.summary.uncovered.length} uncovered.`);
