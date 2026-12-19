#!/usr/bin/env node
// Generate the coverage map and report from the scenario contracts.

import { writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  ENGINEERING_ROOT,
  buildCoverage,
  loadEngineering,
  markdownCoverage,
  validateEngineering,
} from './lib/engineering-evals.mjs';

const result = validateEngineering();
if (result.issues.length > 0) {
  console.error('Refusing to build coverage from invalid contracts.');
  for (const issue of result.issues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
  process.exit(1);
}

const coverage = buildCoverage(result.loaded.contracts, result.loaded.expectations);
writeFileSync(path.join(ENGINEERING_ROOT, 'coverage.json'), `${JSON.stringify(coverage, null, 2)}\n`);
writeFileSync(path.join(ENGINEERING_ROOT, 'COVERAGE.md'), markdownCoverage(coverage));
console.log(`Wrote coverage for ${coverage.summary.expectations} expectations.`);
console.log(`Covered: ${coverage.summary.covered}; uncovered: ${coverage.summary.uncovered.length}.`);
