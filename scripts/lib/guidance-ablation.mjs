// Validation for guidance-ablation experiment definitions.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DEFAULT_GUIDANCE_PATH = path.join(repoRoot, 'evals', 'engineering', 'experiments', 'guidance-ablation.json');
export const ALLOWED_STATUSES = ['untested', 'preliminary', 'effective', 'context-dependent', 'candidate-for-reduced-guidance', 'needs-revision', 'verification-essential'];

export function loadGuidanceAblation(filePath = DEFAULT_GUIDANCE_PATH) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

export function validateGuidanceAblation(definition, { expectationIds = new Set(), root = repoRoot } = {}) {
  const issues = [];
  if (definition?.schemaVersion !== '1.0.0') issues.push({ code: 'schema', path: 'schemaVersion', message: 'must be 1.0.0' });
  if (definition?.methodologyVersion !== '1.0.0') issues.push({ code: 'methodology', path: 'methodologyVersion', message: 'must match methodology' });
  const seen = new Set();
  for (const [index, group] of (definition?.groups ?? []).entries()) {
    const at = `groups[${index}]`;
    for (const field of ['id', 'label', 'hypothesis', 'removalRisk']) {
      if (typeof group?.[field] !== 'string' || !group[field].trim()) issues.push({ code: 'field', path: `${at}.${field}`, message: 'must be a non-empty string' });
    }
    if (group?.id) {
      if (seen.has(group.id)) issues.push({ code: 'duplicate', path: `${at}.id`, message: 'duplicate group id' });
      seen.add(group.id);
    }
    if (!ALLOWED_STATUSES.includes(group?.status)) issues.push({ code: 'status', path: `${at}.status`, message: `must be one of ${ALLOWED_STATUSES.join(', ')}` });
    if (!Array.isArray(group?.instructionRefs) || group.instructionRefs.length === 0) issues.push({ code: 'instructions', path: `${at}.instructionRefs`, message: 'must list instruction files' });
    for (const file of group?.instructionRefs ?? []) {
      if (!existsSync(path.join(root, file))) issues.push({ code: 'instruction-missing', path: `${at}.instructionRefs`, message: `missing ${file}` });
    }
    if (!Array.isArray(group?.expectationRefs) || group.expectationRefs.length === 0) issues.push({ code: 'expectations', path: `${at}.expectationRefs`, message: 'must list expectations' });
    for (const id of group?.expectationRefs ?? []) {
      if (expectationIds.size > 0 && !expectationIds.has(id)) issues.push({ code: 'expectation', path: `${at}.expectationRefs`, message: `unknown expectation ${id}` });
    }
  }
  return issues;
}
