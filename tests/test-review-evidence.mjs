#!/usr/bin/env node
// Rendered evidence-adapter tests.
//
// These tests use Chromium and the existing Playwright installation. They do
// not establish WCAG conformance; they prove that the adapter reports what the
// browser can actually observe, and that unresolved claims stay inconclusive.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFixtureEvidence, verifyClaim } from '../scripts/lib/review-evidence.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixturePath = path.join(repoRoot, 'evals/review/fixtures/check-answers-defective.html');

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

const evidence = await createFixtureEvidence(fixturePath);

try {
  const links = await evidence.resolve('dd a');
  check('selector resolves to three Change links', links.status === 'match' && links.count === 3, JSON.stringify(links));

  const missing = await evidence.resolve('.does-not-exist');
  check('invented selector reports no match', missing.status === 'no-match');

  const invalid = await evidence.resolve('a[');
  check('invalid selector is distinguished', invalid.status === 'invalid');

  const firstName = await evidence.accessibleName('dl > div:nth-of-type(1) a');
  check('first Change link name is "Change biscuits"', firstName.name === 'Change biscuits', JSON.stringify(firstName));

  const buttonName = await evidence.accessibleName('button.button');
  check('button name is "Continue"', buttonName.name === 'Continue', JSON.stringify(buttonName));

  const headings = await evidence.headingStructure();
  check('heading levels are h1, h3, h2', headings.headings.map((item) => item.level).join(',') === '1,3,2', JSON.stringify(headings.headings));
  check('one heading jump is observed', headings.jumps.length === 1, JSON.stringify(headings.jumps));

  const size = await evidence.targetSize('button.button');
  check('button is at least 44 CSS pixels tall', size.height >= 44, JSON.stringify(size));

  const resolver = await evidence.buildResolver([
    'dd a',
    'dl > div:nth-of-type(1) a',
    'span.visually-hidden',
    'button.button',
  ]);
  check('resolver: dd a is a superset of one link', resolver.overlap('dd a', 'dl > div:nth-of-type(1) a').status === 'superset');
  check('resolver: an exact occurrence selector matches', resolver.overlap('dl > div:nth-of-type(1) a', 'dl > div:nth-of-type(1) a').status === 'exact');
  check('resolver: a hidden span is related to its link', resolver.overlap('span.visually-hidden', 'dl > div:nth-of-type(1) a').status === 'partial');

  const contradicted = await verifyClaim({
    index: 0,
    selector: 'button.button',
    criterion: '4.1.2',
    issue: 'The button has no accessible name.',
    impact: 'Screen-reader users cannot identify it.',
  }, evidence);
  check('claim "button has no name" is contradicted', contradicted.verification.outcome === 'contradicted');
  check('claim records the observed name', contradicted.verification.observedName === 'Continue');

  const unsupportedClaim = await verifyClaim({
    index: 1,
    selector: 'dl > div:nth-of-type(1) a',
    criterion: '2.4.4',
    issue: 'The link name is misleading.',
    impact: 'Screen-reader users may choose the wrong link.',
  }, evidence);
  check('an unsupported assertion stays inconclusive', unsupportedClaim.verification.outcome === 'inconclusive');
  check('inconclusive record names its limitation', unsupportedClaim.verification.limitations.length > 0);

  const skip = await evidence.skipLinkActivation();
  check('skip link focuses visibly', skip.status === 'measured' && skip.focused.visible, JSON.stringify(skip));
  check('skip link activation targets #main', skip.after.hash === '#main', JSON.stringify(skip.after));
} finally {
  await evidence.close();
}

const failures = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.pass ? '' : ` — ${item.detail}`}`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} review-evidence tests passed.`);
if (failures.length > 0) process.exit(1);
