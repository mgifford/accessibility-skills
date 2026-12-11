#!/usr/bin/env node
// Validate reference-only cross-project evidence records.

import { existsSync } from 'node:fs';
import path from 'node:path';
import { DEFAULT_REFERENCES_PATH, loadEvidenceReferences, validateEvidenceReferences } from './lib/evidence-references.mjs';

const file = process.argv[2] ?? DEFAULT_REFERENCES_PATH;
if (!existsSync(file)) {
  console.error(`Not found: ${file}`);
  process.exit(1);
}
const document = loadEvidenceReferences(file);
const issues = validateEvidenceReferences(document);
if (issues.length > 0) {
  console.error(`Evidence reference validation failed: ${issues.length} issue(s)`);
  for (const issue of issues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
  process.exit(1);
}
console.log(`Validated ${document.references.length} evidence reference(s). These are references, not verified findings.`);
