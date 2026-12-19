#!/usr/bin/env node
// Validate guidance-ablation definitions and print their status.

import { loadGuidanceAblation, validateGuidanceAblation } from './lib/guidance-ablation.mjs';
import { loadEngineering } from './lib/engineering-evals.mjs';

const definition = loadGuidanceAblation();
const { expectations } = loadEngineering();
const issues = validateGuidanceAblation(definition, { expectationIds: new Set(expectations.expectations.map((item) => item.id)) });
if (issues.length > 0) {
  console.error(`Guidance ablation validation failed: ${issues.length} issue(s)`);
  for (const issue of issues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
  process.exit(1);
}
console.log(`Validated ${definition.groups.length} guidance group(s). No ablation run executed.`);
for (const group of definition.groups) console.log(`- ${group.id}: ${group.status}`);
