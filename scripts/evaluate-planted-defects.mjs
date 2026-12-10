#!/usr/bin/env node
// Evaluate engine observations against the planted-defect manifest.
//
// The result separates planted defects that were caught from planted defects
// that were missed, manual-only defects that engines are not expected to catch,
// and engine findings outside the planted set (unplanned).

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  evaluatePlantedDefects,
  plantedReportMarkdown,
} from './lib/planted-defects.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.lastIndexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const has = (name) => args.includes(name);

function usage() {
  return `Usage: node scripts/evaluate-planted-defects.mjs --issues FILE --observations FILE [options]

Options:
  --issues FILE         Upstream planted-defect manifest (required)
  --observations FILE   Open Scans a11y-observation artifact or a JSON observation array (required)
  --fingerprints FILE   Canonical fingerprint sidecar (default: evals/labs/record-a-goose-sighting/fingerprints.json)
  --signals FILE        Optional extra engine signals: [{ issueId, engine, ruleId, expected }]
  --base-path PATH      URL base path to strip (default: record-a-goose-sighting)
  --out FILE            Write the Markdown report to a file
  --json                Print the structured result as JSON
  --help                Show this help

Only failed and cantTell observations are evaluated. A manual issue with no
engine signal is not a miss. Unplanned findings are highlighted, not counted as
false positives.`;
}

if (has('--help') || has('-h')) {
  console.log(usage());
  process.exit(0);
}

function looksLikePlaceholder(value) {
  return /(^|\/)path\/to(\/|$)|<[^>]+>/.test(String(value ?? ''));
}

function readJson(filePath, label) {
  const resolved = path.resolve(repoRoot, filePath);
  if (!existsSync(resolved)) {
    console.error(`${label} not found: ${resolved}`);
    if (looksLikePlaceholder(filePath)) {
      console.error('This looks like the documentation placeholder. Replace it with a real checkout path.');
    }
    process.exit(2);
  }
  try {
    return JSON.parse(readFileSync(resolved, 'utf8'));
  } catch (error) {
    console.error(`${label} is not valid JSON: ${resolved}`);
    console.error(String(error.message ?? error).split('\n')[0]);
    process.exit(2);
  }
}

const issuesPath = arg('--issues');
const observationsPath = arg('--observations');
if (!issuesPath || !observationsPath) {
  console.error('--issues and --observations are required.');
  console.error(usage());
  process.exit(2);
}
if (looksLikePlaceholder(issuesPath)) {
  console.error(`--issues still contains a placeholder: ${issuesPath}`);
  console.error('Use a real checkout path, for example ../record-a-goose-sighting/docs/original-goose-issues.json.');
  process.exit(2);
}
if (looksLikePlaceholder(observationsPath)) {
  console.error(`--observations still contains a placeholder: ${observationsPath}`);
  console.error('Use a real observation file, for example evals/labs/record-a-goose-sighting/observations.example.json.');
  process.exit(2);
}

const issuesBuffer = readFileSync(path.resolve(repoRoot, issuesPath));
const issuesDocument = JSON.parse(issuesBuffer.toString('utf8'));
const observations = readJson(observationsPath, '--observations');
const fingerprintsPath = arg('--fingerprints', 'evals/labs/record-a-goose-sighting/fingerprints.json');
const fingerprints = existsSync(path.resolve(repoRoot, fingerprintsPath))
  ? readJson(fingerprintsPath, '--fingerprints')
  : null;
if (has('--fingerprints') && !fingerprints) {
  console.error(`--fingerprints not found: ${path.resolve(repoRoot, fingerprintsPath)}`);
  process.exit(2);
}
const signalsPath = arg('--signals');
const signals = signalsPath ? readJson(signalsPath, '--signals') : [];
if (!Array.isArray(signals)) {
  console.error('--signals must contain a JSON array.');
  process.exit(2);
}

if (fingerprints?.source?.issuesSha256) {
  const actualHash = createHash('sha256').update(issuesBuffer).digest('hex');
  if (actualHash !== fingerprints.source.issuesSha256) {
    console.error('Fingerprint sidecar is stale for this issues manifest.');
    console.error(`Expected ${fingerprints.source.issuesSha256}, got ${actualHash}.`);
    console.error('Regenerate with scripts/fingerprint-planted-defects.mjs before evaluating.');
    process.exit(1);
  }
}

if (fingerprints) {
  const missing = (issuesDocument.issues ?? []).filter((issue) => !((fingerprints.issues ?? []).some((entry) => entry.id === issue.id)));
  if (missing.length > 0) {
    console.error(`Fingerprint sidecar is missing ${missing.length} issue(s): ${missing.map((issue) => issue.id).join(', ')}`);
    process.exit(1);
  }
}

const result = evaluatePlantedDefects({
  issuesDocument,
  fingerprints,
  observations,
  extraSignals: signals,
  basePath: arg('--base-path', 'record-a-goose-sighting'),
});

const markdown = plantedReportMarkdown(result);
const outPath = arg('--out');
if (outPath) {
  writeFileSync(path.resolve(repoRoot, outPath), markdown);
  if (!has('--json')) console.log(`Wrote ${outPath}.`);
}
if (has('--json')) {
  console.log(JSON.stringify(result, null, 2));
} else if (!outPath) {
  console.log(markdown);
}
