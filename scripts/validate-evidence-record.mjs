#!/usr/bin/env node
// Validate an executed-evidence record.
//
// The record format is intentionally small. It is not a replacement for Open
// Scans observations, WCAG Spine entities or OLN records; it references them.
// Validation checks that a claim's level is supported by the evidence recorded
// for it, and that a remediation does not claim a test result it did not get.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  summarizeEvidence,
  validateEvaluationRecord,
} from './lib/evidence-levels.mjs';

const args = process.argv.slice(2);
const summary = args.includes('--summary');
const files = args.filter((arg) => arg !== '--summary');

if (files.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: node scripts/validate-evidence-record.mjs <record.json> [--summary]

Validates an accessibility evaluation record against the evidence-level rules in
scripts/lib/evidence-levels.mjs. Exit status is 1 when a record is invalid.

The record is not a conformance claim. It links observations, tests,
remediations, revisions and limitations so another person can inspect them.`);
  process.exit(files.length === 0 ? 1 : 0);
}

let failed = false;

for (const file of files) {
  const absolute = path.resolve(file);
  if (!existsSync(absolute)) {
    console.error(`${file}: not found`);
    failed = true;
    continue;
  }

  let record;
  try {
    record = JSON.parse(readFileSync(absolute, 'utf8'));
  } catch (error) {
    console.error(`${file}: invalid JSON: ${error.message}`);
    failed = true;
    continue;
  }

  const issues = validateEvaluationRecord(record);
  if (issues.length > 0) {
    failed = true;
    console.error(`${file}: ${issues.length} issue(s)`);
    for (const issue of issues) {
      console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
    }
    continue;
  }

  console.log(`${file}: valid`);
  if (summary) {
    console.log(JSON.stringify(summarizeEvidence(record), null, 2));
  }
}

process.exitCode = failed ? 1 : 0;
