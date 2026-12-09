#!/usr/bin/env node
// Generate or verify canonical fingerprints for a planted-defect issue manifest.
//
// The upstream issue manifest remains the source of truth. This script computes
// a11y/pattern/v1 and a11y/occurrence/v1 fingerprints with the canonical
// implementation from an ACCESSIBILITY.md checkout. It does not copy the
// upstream issue text into the fingerprint sidecar.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildFingerprintManifest } from './lib/planted-defects.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.lastIndexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const has = (name) => args.includes(name);

function usage() {
  return `Usage: node scripts/fingerprint-planted-defects.mjs --issues FILE [options]

Options:
  --issues FILE             Upstream planted-defect manifest (required)
  --canonical DIR           ACCESSIBILITY.md checkout with examples/fingerprints/
  --out FILE                Fingerprint sidecar (default: evals/labs/record-a-goose-sighting/fingerprints.json)
  --overrides FILE          Local occurrence/signal overrides
  --source-file PATH        Path label for the upstream issues file
  --scope ID                Repository scope id (default: issues.source.repository)
  --repository-revision SHA Revision of the issues repository
  --documented-commit SHA  Full SHA documented by the upstream manifest
  --check                   Recompute and compare with the committed sidecar
  --json                    Print the manifest or result as JSON

The fingerprint computation is imported from the canonical checkout; this
repository does not maintain a second implementation. If the checkout is
missing, the script fails clearly instead of inventing hashes.`;
}

if (has('--help') || has('-h')) {
  console.log(usage());
  process.exit(0);
}

const issuesPath = arg('--issues');
if (!issuesPath) {
  console.error('--issues is required.');
  console.error(usage());
  process.exit(2);
}
const canonical = path.resolve(repoRoot, arg('--canonical', '../ACCESSIBILITY.md'));
const outPath = path.resolve(repoRoot, arg('--out', 'evals/labs/record-a-goose-sighting/fingerprints.json'));
const overridesPath = path.resolve(repoRoot, arg('--overrides', 'evals/labs/record-a-goose-sighting/overrides.json'));
const check = has('--check');
const json = has('--json');

const corePath = path.join(canonical, 'examples/fingerprints/fingerprint-core.mjs');
if (!existsSync(corePath)) {
  console.error(`Canonical fingerprint implementation not found at ${corePath}.`);
  console.error('Pass --canonical with an ACCESSIBILITY.md checkout that contains examples/fingerprints/.');
  console.error('No hashes were invented and no file was written.');
  process.exit(1);
}

const issuesBuffer = readFileSync(path.resolve(repoRoot, issuesPath));
const issuesDocument = JSON.parse(issuesBuffer.toString('utf8'));
const overrides = existsSync(overridesPath)
  ? JSON.parse(readFileSync(overridesPath, 'utf8'))
  : {};

const { computeDigest } = await import(pathToFileURL(corePath).href);
const canonicalGit = spawnSync('git', ['-C', canonical, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
const canonicalRevision = canonicalGit.status === 0 ? canonicalGit.stdout.trim() : null;
const issuesSha256 = createHash('sha256').update(issuesBuffer).digest('hex');

let manifest;
try {
  manifest = buildFingerprintManifest(issuesDocument, {
    computeDigest,
    scopeId: arg('--scope', issuesDocument?.source?.repository),
    repositoryRevision: arg('--repository-revision', issuesDocument?.source?.commit ?? null),
    documentedCommit: arg('--documented-commit', issuesDocument?.source?.commit ?? null),
    issuesFile: arg('--source-file', issuesPath),
    issuesSha256,
    canonicalRepository: 'https://github.com/mgifford/ACCESSIBILITY.md',
    canonicalRevision,
    overrides,
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (check) {
  if (!existsSync(outPath)) {
    console.error(`Committed sidecar not found at ${path.relative(repoRoot, outPath)}.`);
    process.exit(1);
  }
  const committed = JSON.parse(readFileSync(outPath, 'utf8'));
  const same = JSON.stringify(committed) === JSON.stringify(manifest);
  if (json) console.log(JSON.stringify({ current: same, out: path.relative(repoRoot, outPath) }, null, 2));
  else if (same) console.log('Planted-defect fingerprints are current.');
  else console.error('Committed fingerprints are stale. Run without --check and review the diff.');
  process.exit(same ? 0 : 1);
}

if (json) {
  console.log(JSON.stringify(manifest, null, 2));
} else {
  writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote ${manifest.issueCount} issues and ${manifest.occurrenceCount} occurrences to ${path.relative(repoRoot, outPath)}.`);
  console.log(`Canonical profile revision: ${canonicalRevision ?? 'unknown'}.`);
  console.log(`Upstream issues SHA-256: ${issuesSha256}.`);
}
