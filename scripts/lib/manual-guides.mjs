// Validation for project-specific manual testing guides.
//
// A guide is a proposed procedure, not a completed assessment. This checks
// structure and claims, not whether a person can successfully perform it.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REQUIRED_FIELDS = ['What', 'Why', 'Preconditions', 'Steps', 'Expected', 'Evidence', 'Limitations'];

export function loadManualGuide(relativePath) {
  return readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

export function validateManualGuide(text, { name = 'guide' } = {}) {
  const issues = [];
  if (!/proposed procedures/i.test(text)) issues.push({ code: 'status', path: `${name}`, message: 'must state that procedures are proposed' });
  if (!/not a completed assessment/i.test(text)) issues.push({ code: 'status', path: `${name}`, message: 'must state that this is not a completed assessment' });
  if (!/## Roles|## roles/i.test(text)) issues.push({ code: 'roles', path: `${name}`, message: 'must identify roles' });
  if (/\b(?:WCAG\s*2\.2\s*AA\s+conformant|certified|guarantees? conformance)\b/i.test(text)) {
    issues.push({ code: 'claim', path: `${name}`, message: 'must not claim conformance or certification' });
  }
  const anchors = [...text.matchAll(/<a id="([^"]+)"><\/a>/g)].map((match) => match[1]);
  if (anchors.length === 0) issues.push({ code: 'procedures', path: `${name}`, message: 'must contain at least one procedure anchor' });
  for (const anchor of anchors) {
    const start = text.indexOf(`<a id="${anchor}"></a>`);
    const next = text.indexOf('<a id="', start + 1);
    const section = text.slice(start, next === -1 ? text.length : next);
    for (const field of REQUIRED_FIELDS) {
      const pattern = field === 'Evidence' ? /\*\*Evidence/i : new RegExp(`\\*\\*${field}:?\\*\\*`, 'i');
      if (!pattern.test(section)) {
        issues.push({ code: 'field', path: `${name}#${anchor}`, message: `missing ${field}` });
      }
    }
  }
  return issues;
}

export function validateManualGuides(root = repoRoot) {
  const issues = [];
  for (const relativePath of ['evals/engineering/manual/theme-aware-website.md', 'evals/engineering/manual/dynamic-form.md']) {
    if (!existsSync(path.join(root, relativePath))) {
      issues.push({ code: 'missing', path: relativePath, message: 'guide file not found' });
      continue;
    }
    issues.push(...validateManualGuide(readFileSync(path.join(root, relativePath), 'utf8'), { name: relativePath }));
  }
  return issues;
}
