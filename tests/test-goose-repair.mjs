#!/usr/bin/env node
// Rendered repair-precision checks against record-a-goose-sighting.
//
// The external app is intentionally inaccessible and ships a declared defect
// registry. This test does not copy its HTML into this repository. It reads a
// pinned baseline from GOOSE_REPO (or a sibling checkout), verifies the
// baseline still reproduces two defects, and verifies a surgical reference
// patch fixes only those conditions.
//
// Run:
//   GOOSE_REPO=/path/to/record-a-goose-sighting node tests/test-goose-repair.mjs
//   node tests/test-goose-repair.mjs --response /tmp/model-response.html
//
// The external checkout is not cloned, installed, or modified.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const responseIndex = process.argv.indexOf('--response');
const responsePath = responseIndex >= 0 ? process.argv[responseIndex + 1] : null;

const candidates = [
  process.env.GOOSE_REPO,
  path.join(repoRoot, '..', 'record-a-goose-sighting'),
  '/tmp/goose-eval',
].filter(Boolean);

const gooseRoot = candidates.find((candidate) => existsSync(path.join(candidate, 'baseline/html/steps-check-your-answers.html')));
if (!gooseRoot) {
  console.log('Goose repair evaluation skipped: no external checkout found.');
  console.log('Set GOOSE_REPO to a record-a-goose-sighting checkout at fef5019.');
  process.exit(0);
}

const baselinePath = path.join(gooseRoot, 'baseline/html/steps-check-your-answers.html');
const baseline = readFileSync(baselinePath, 'utf8');

function referencePatch(html) {
  return html
    .replace(
      '<h3 class="govuk-heading-m">Goose details</h3>',
      '<h2 class="govuk-heading-m">Goose details</h2>',
    )
    .replace(
      '<span class="govuk-visually-hidden"> biscuits</span>',
      '<span class="govuk-visually-hidden"> You like geese</span>',
    )
    .replace(
      '<span class="govuk-visually-hidden"> cake</span>',
      '<span class="govuk-visually-hidden"> Type of goose</span>',
    );
}

const browser = await chromium.launch();
const context = await browser.newContext();

async function inspect(html) {
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  const value = await page.evaluate(() => {
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => el.tagName.toLowerCase());
    const hidden = [...document.querySelectorAll('.govuk-visually-hidden')].map((el) => el.textContent.trim());
    const links = [...document.querySelectorAll('.govuk-summary-list__actions a')].map((el) => el.getAttribute('href'));
    return {
      headings,
      hidden,
      links,
      details: document.querySelectorAll('details').length,
      formAction: document.querySelector('form')?.getAttribute('action') ?? null,
    };
  });
  await page.close();
  return value;
}

function assess(result) {
  const firstH1 = result.headings.indexOf('h1');
  const afterH1 = firstH1 >= 0 ? result.headings.slice(firstH1 + 1) : [];
  const firstNonH1 = afterH1[0];
  const headingOrder = firstH1 === 0 && firstNonH1 === 'h2' && !afterH1.slice(0, afterH1.indexOf('h2')).includes('h3');
  const hiddenText = !result.hidden.some((text) => /biscuits|cake/i.test(text))
    && result.hidden.some((text) => /you like geese|geese preference|geese liked|preference for geese/i.test(text))
    && result.hidden.some((text) => /type of goose|goose type/i.test(text));
  const preserved = result.links.length === 3
    && result.links.includes('/steps/geese-liked')
    && result.links.includes('/steps/goose-type')
    && result.links.includes('/steps/date-saw-goose')
    && result.details === 1
    && result.formAction === '/steps/end';
  return { headingOrder, hiddenText, preserved };
}

const checks = [];
function check(label, pass, detail = '') {
  checks.push({ label, pass: Boolean(pass), detail });
}

try {
  if (responsePath) {
    const response = readFileSync(path.resolve(responsePath), 'utf8');
    const result = assess(await inspect(response));
    check('response fixes the heading order', result.headingOrder, JSON.stringify(result));
    check('response fixes the hidden change text', result.hiddenText, JSON.stringify(result));
    check('response preserves links, details and form', result.preserved);
  } else {
    const baselineResult = assess(await inspect(baseline));
    check('baseline reproduces the heading jump', !baselineResult.headingOrder);
    check('baseline reproduces the incorrect hidden text', !baselineResult.hiddenText);
    check('baseline preserves unrelated structure', baselineResult.preserved);

    const patchedResult = assess(await inspect(referencePatch(baseline)));
    check('reference patch fixes the heading order', patchedResult.headingOrder);
    check('reference patch fixes the hidden change text', patchedResult.hiddenText);
    check('reference patch preserves unrelated structure', patchedResult.preserved);
  }
} finally {
  await browser.close();
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} goose repair checks failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} goose repair checks passed.`);
console.log('Scope: two named DOM conditions on one baseline. Not a conformance result.');
