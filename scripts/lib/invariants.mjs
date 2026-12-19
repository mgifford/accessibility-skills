// Select and validate accessibility invariants for an evaluation scenario.
//
// The catalogue is illustrative. WCAG, ACCESSIBILITY.md and WCAG Spine remain
// authoritative. This module only helps an evaluation name the properties it
// intends to preserve, so a repair is not judged solely by the defect it fixes.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DEFAULT_INVARIANTS_PATH = path.join(repoRoot, 'evals', 'invariants.json');

export function loadInvariants(cataloguePath = DEFAULT_INVARIANTS_PATH) {
  return JSON.parse(readFileSync(cataloguePath, 'utf8'));
}

export function validateInvariants(catalogue) {
  const issues = [];
  if (catalogue?.schemaVersion !== '1') {
    issues.push({ code: 'unknown-schema', path: 'schemaVersion', message: 'must be "1"' });
  }
  const invariants = Array.isArray(catalogue?.invariants) ? catalogue.invariants : [];
  if (invariants.length === 0) {
    issues.push({ code: 'empty', path: 'invariants', message: 'must contain at least one invariant' });
  }

  const ids = new Set();
  const areas = new Set();
  for (const [index, invariant] of invariants.entries()) {
    const at = `invariants[${index}]`;
    for (const field of ['id', 'area', 'statement']) {
      if (typeof invariant?.[field] !== 'string' || !invariant[field].trim()) {
        issues.push({ code: 'missing-field', path: `${at}.${field}`, message: 'must be a non-empty string' });
      }
    }
    if (invariant?.id) {
      if (ids.has(invariant.id)) issues.push({ code: 'duplicate-id', path: `${at}.id`, message: 'duplicate id' });
      ids.add(invariant.id);
    }
    if (invariant?.area) areas.add(invariant.area);
    for (const field of ['appliesTo', 'verification', 'canonicalRefs']) {
      if (!Array.isArray(invariant?.[field]) || invariant[field].some((item) => typeof item !== 'string' || !item.trim())) {
        issues.push({ code: 'invalid-array', path: `${at}.${field}`, message: 'must be an array of non-empty strings' });
      }
    }
  }

  return { issues, count: invariants.length, areas: [...areas] };
}

export function selectInvariants(tags, catalogue = loadInvariants()) {
  const wanted = new Set((Array.isArray(tags) ? tags : [tags]).filter(Boolean));
  return (catalogue.invariants ?? []).filter((invariant) => (
    invariant.appliesTo.includes('all')
    || invariant.appliesTo.some((tag) => wanted.has(tag))
  ));
}
