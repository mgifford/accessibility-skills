// Validation for reference-only cross-project evidence records.
//
// This checks shape and provenance, not whether the producer's evidence is true.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DEFAULT_REFERENCES_PATH = path.join(repoRoot, 'evals', 'engineering', 'evidence-references.example.json');
export const PRODUCERS = [
  'mgifford/ACCESSIBILITY.md',
  'mgifford/open-scans',
  'mgifford/design-system-lab',
  'mgifford/drupal-core-lab',
  'mgifford/openacr-release-evidence',
  'mgifford/wcag-spine',
  'mgifford/oln',
];
export const STATUSES = ['referenced', 'unavailable', 'not-tested'];

export function loadEvidenceReferences(filePath = DEFAULT_REFERENCES_PATH) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

export function validateEvidenceReferences(document) {
  const issues = [];
  if (document?.schemaVersion !== '1.0.0') issues.push({ code: 'schema', path: 'schemaVersion', message: 'must be 1.0.0' });
  const references = Array.isArray(document?.references) ? document.references : [];
  if (references.length === 0) issues.push({ code: 'empty', path: 'references', message: 'must contain at least one reference' });
  for (const [index, reference] of references.entries()) {
    const at = `references[${index}]`;
    for (const field of ['producer', 'revision', 'artifactType', 'id', 'scope', 'retrievedAt']) {
      if (typeof reference?.[field] !== 'string' || !reference[field].trim()) {
        issues.push({ code: 'field', path: `${at}.${field}`, message: 'must be a non-empty string' });
      }
    }
    if (!PRODUCERS.includes(reference?.producer)) issues.push({ code: 'producer', path: `${at}.producer`, message: `unknown producer ${reference?.producer}` });
    if (reference?.producer !== 'mgifford/oln' && !/^[a-f0-9]{40}$/.test(reference?.revision ?? '')) {
      issues.push({ code: 'revision', path: `${at}.revision`, message: 'must be a 40-character lower-case Git revision' });
    }
    if (!STATUSES.includes(reference?.status)) issues.push({ code: 'status', path: `${at}.status`, message: `must be one of ${STATUSES.join(', ')}` });
    if (!Array.isArray(reference?.limitations) || reference.limitations.length === 0) issues.push({ code: 'limitations', path: `${at}.limitations`, message: 'must record at least one limitation' });
    for (const forbidden of ['content', 'report', 'records', 'body', 'html']) {
      if (forbidden in (reference ?? {})) issues.push({ code: 'embedded-evidence', path: `${at}.${forbidden}`, message: 'do not embed producer evidence; reference it' });
    }
    if (typeof reference?.scope === 'string' && /\/Users\/|\/home\//.test(reference.scope)) issues.push({ code: 'local-path', path: `${at}.scope`, message: 'must not contain a local path' });
  }
  return issues;
}
