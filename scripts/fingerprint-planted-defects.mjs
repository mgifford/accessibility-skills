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
import { isDeepStrictEqual } from 'node:util';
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

function looksLikePlaceholder(value) {
  return /(^|\/)path\/to(\/|$)|<[^>]+>/.test(String(value ?? ''));
}

function gitValue(directory, gitArgs) {
  const result = spawnSync('git', ['-C', directory, ...gitArgs], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : null;
}

const issuesPath = arg('--issues');
if (!issuesPath) {
  console.error('--issues is required.');
  console.error(usage());
  process.exit(2);
}
if (looksLikePlaceholder(issuesPath)) {
  console.error(`--issues still contains a placeholder: ${issuesPath}`);
  console.error('Use a real checkout path, for example ../record-a-goose-sighting/docs/original-goose-issues.json.');
  process.exit(2);
}
const resolvedIssuesPath = path.resolve(repoRoot, issuesPath);
if (!existsSync(resolvedIssuesPath)) {
  console.error(`Issues file not found: ${resolvedIssuesPath}`);
  console.error('Check the path or clone the upstream repository. No file was written.');
  process.exit(2);
}
const canonicalArg = arg('--canonical', '../ACCESSIBILITY.md');
if (looksLikePlaceholder(canonicalArg)) {
  console.error(`--canonical still contains a placeholder: ${canonicalArg}`);
  console.error('Use a real ACCESSIBILITY.md checkout, for example ../ACCESSIBILITY.md.');
  process.exit(2);
}
const canonical = path.resolve(repoRoot, canonicalArg);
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

const issuesBuffer = readFileSync(resolvedIssuesPath);
const issuesDocument = JSON.parse(issuesBuffer.toString('utf8'));
const overrides = existsSync(overridesPath)
  ? JSON.parse(readFileSync(overridesPath, 'utf8'))
  : {};

const { computeDigest } = await import(pathToFileURL(corePath).href);
const canonicalRevision = gitValue(canonical, ['rev-parse', 'HEAD']);
const issuesSha256 = createHash('sha256').update(issuesBuffer).digest('hex');
const issuesDirectory = path.dirname(resolvedIssuesPath);
const autoRevision = gitValue(issuesDirectory, ['rev-parse', 'HEAD']);
const repositoryRevision = arg('--repository-revision', autoRevision ?? issuesDocument?.source?.commit ?? null);
const documentedRaw = arg('--documented-commit', issuesDocument?.source?.commit ?? null);
const documentedCommit = documentedRaw
  ? (gitValue(issuesDirectory, ['rev-parse', documentedRaw]) ?? documentedRaw)
  : null;

let manifest;
try {
  manifest = buildFingerprintManifest(issuesDocument, {
    computeDigest,
    scopeId: arg('--scope', issuesDocument?.source?.repository),
    repositoryRevision,
    documentedCommit,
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
  const comparable = (value) => ({
    schemaVersion: value.schemaVersion,
    issueCount: value.issueCount,
    occurrenceCount: value.occurrenceCount,
    source: {
      issuesSha256: value.source?.issuesSha256 ?? null,
      profiles: value.source?.profiles ?? null,
    },
    issues: value.issues,
  });
  const same = isDeepStrictEqual(comparable(committed), comparable(manifest));
  const metadataCurrent = isDeepStrictEqual(committed.source, manifest.source);
  if (json) console.log(JSON.stringify({ current: same, metadataCurrent, out: path.relative(repoRoot, outPath) }, null, 2));
  else if (same) {
    console.log('Planted-defect fingerprints are current.');
    if (!metadataCurrent) console.log('Source metadata differs; run without --check to refresh provenance.');
  } else console.error('Committed fingerprints are stale. Run without --check and review the diff.');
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
