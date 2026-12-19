#!/usr/bin/env node
// Validate the project-specific manual testing guides.

import { validateManualGuides } from './lib/manual-guides.mjs';

const issues = validateManualGuides();
if (issues.length > 0) {
  console.error(`Manual guide validation failed: ${issues.length} issue(s)`);
  for (const issue of issues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
  process.exit(1);
}
console.log('Validated 2 manual testing guide(s).');
