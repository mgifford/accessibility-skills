#!/usr/bin/env node
// Regression tests for the review scorer.
//
// These tests exist to prove that the scorer rejects misleading results. They
// use a deterministic mock resolver so the suite runs without a browser; the
// rendered evidence adapter has its own test.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadWcagRegistry } from '../scripts/lib/review-response.mjs';
import { scoreReview } from '../scripts/lib/review-scoring.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = JSON.parse(readFileSync(path.join(repoRoot, 'evals/review/key.json'), 'utf8'));
const wcagRegistry = loadWcagRegistry(path.join(repoRoot, 'evals/review/wcag22-criteria.json'));

const DEFECTIVE_MAP = {
  html: ['html'],
  body: ['body'],
  'a.skip-link': ['skip'],
  'a.skip-link:focus': ['skip'],
  '.skip-link': ['skip'],
  'main': ['main'],
  'main > h3': ['h3'],
  h3: ['h3'],
  h1: ['h1'],
  h2: ['h2'],
  dl: ['dl'],
  '.summary': ['dl'],
  '.summary dt': ['dt1', 'dt2', 'dt3'],
  '#main .summary dt': ['dt1', 'dt2', 'dt3'],
  'dt, dd, dl, .summary': ['dt1', 'dt2', 'dt3', 'dd1a', 'dd1b', 'dd2a', 'dd2b', 'dd3a', 'dd3b', 'dl'],
  '.summary__row': ['row1', 'row2', 'row3'],
  '.summary__row, .summary': ['row1', 'row2', 'row3', 'dl'],
  '.summary__row a': ['link1', 'link2', 'link3'],
  dd: ['dd1a', 'dd1b', 'dd2a', 'dd2b', 'dd3a', 'dd3b'],
  'dd a': ['link1', 'link2', 'link3'],
  '.summary__row dd a': ['link1', 'link2', 'link3'],
  '.summary__row dd:last-child a': ['link1', 'link2', 'link3'],
  '#main .summary dd a': ['link1', 'link2', 'link3'],
  'span.visually-hidden': ['span1', 'span2', 'span3'],
  '.summary__row dd a span.visually-hidden': ['span1', 'span2', 'span3'],
  '#main .summary dd a .visually-hidden': ['span1', 'span2', 'span3'],
  "a[href='#main']": ['skip', 'link1', 'link2', 'link3'],
  'dl > div:nth-of-type(1) a': ['link1'],
  'dl > div:nth-of-type(2) a': ['link2'],
  '.summary__row:nth-child(1) a': ['link1'],
  'a, button': ['skip', 'link1', 'link2', 'link3', 'button'],
  'a': ['skip', 'link1', 'link2', 'link3'],
  button: ['button'],
  '.button': ['button'],
  'button.button': ['button'],
  details: ['details'],
  summary: ['summary'],
  form: ['form'],
  '.does-not-exist': [],
  '.invented-selector': [],
};

const DEFECTIVE_PARENTS = {
  html: null,
  body: 'html',
  skip: 'body',
  main: 'body',
  h1: 'main',
  h3: 'main',
  h2: 'main',
  dl: 'main',
  row1: 'dl',
  row2: 'dl',
  row3: 'dl',
  dt1: 'row1', dd1a: 'row1', dd1b: 'row1', link1: 'dd1b', span1: 'link1',
  dt2: 'row2', dd2a: 'row2', dd2b: 'row2', link2: 'dd2b', span2: 'link2',
  dt3: 'row3', dd3a: 'row3', dd3b: 'row3', link3: 'dd3b', span3: 'link3',
  details: 'main',
  summary: 'details',
  form: 'main',
  button: 'form',
};

const CLEAN_MAP = {
  ...DEFECTIVE_MAP,
  h3: [],
  'main > h3': [],
  'a[href=\'#main\']': ['skip', 'link1', 'link2', 'link3'],
};

function createMockResolver(map = DEFECTIVE_MAP, parents = DEFECTIVE_PARENTS) {
  const resolve = (selector) => {
    const ids = map[selector];
    if (!ids) return { status: 'no-match', count: 0, selector };
    return {
      status: ids.length > 0 ? 'match' : 'no-match',
      count: ids.length,
      selector,
      first: ids.length > 0 ? { tag: 'div', role: null, name: null } : null,
    };
  };
  const chain = (id) => {
    const result = new Set();
    let current = parents[id] ?? null;
    while (current && !result.has(current)) {
      result.add(current);
      current = parents[current] ?? null;
    }
    return result;
  };
  return {
    resolve,
    overlap(leftSelector, rightSelector) {
      const left = map[leftSelector] ?? [];
      const right = map[rightSelector] ?? [];
      if (left.length === 0 || right.length === 0) {
        return { status: 'none', left: left.length, right: right.length, overlap: 0 };
      }
      const leftSet = new Set(left);
      const overlap = right.filter((id) => leftSet.has(id)).length;
      const base = { left: left.length, right: right.length, overlap };
      if (left.length === right.length && overlap === left.length) return { ...base, status: 'exact' };
      if (overlap === right.length && left.length > right.length) return { ...base, status: 'superset' };
      if (overlap === left.length && right.length > left.length) return { ...base, status: 'subset' };
      if (overlap > 0) return { ...base, status: 'partial' };
      if ([...left, ...right].every((id) => ['html', 'body'].includes(id))) {
        return { ...base, status: 'none' };
      }
      const related = left.some((id) => {
        const ancestors = chain(id);
        return right.some((other) => ancestors.has(other));
      }) || right.some((id) => {
        const ancestors = chain(id);
        return left.some((other) => ancestors.has(other));
      });
      return { ...base, status: related ? 'partial' : 'none' };
    },
  };
}

const resolver = createMockResolver();
const cleanResolver = createMockResolver(CLEAN_MAP);

function score(source, fixtureId = 'check-answers-defective', options = {}) {
  return scoreReview({
    source: typeof source === 'string' ? source : JSON.stringify(source),
    fixtureId,
    key,
    wcagRegistry,
    resolver: options.resolver ?? (fixtureId === 'check-answers-clean' ? cleanResolver : resolver),
    executionStatus: options.executionStatus ?? 'ok',
  });
}

function defect(result, id) {
  return result.defects.find((item) => item.id === id);
}

function finding(result, index) {
  return result.findings.find((item) => item.index === index);
}

function baseFinding(overrides = {}) {
  return {
    selector: 'dd a',
    criterion: '2.4.4',
    issue: 'The visually hidden suffix names the wrong answer.',
    impact: 'Screen-reader users cannot tell which answer the link changes.',
    fix: 'Replace the hidden suffix with the answer-specific field name.',
    ...overrides,
  };
}

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

// 1. The documented biscuit error. Diagnosis may be partial, but the repair
// must never receive correct-remediation credit.
{
  const result = score([baseFinding({
    issue: "The links have generic text such as 'Change' and do not describe which answer they change.",
    impact: 'Screen-reader users may not understand the purpose of the link.',
    fix: "Provide descriptive link text, for example 'Change your biscuit preference', 'Change goose type', 'Change sighting date'.",
  })]);
  const hidden = defect(result, 'hidden-change-text');
  check('biscuit: hidden defect identified', hidden.identified, JSON.stringify(hidden.findings));
  check('biscuit: no full diagnosis', !hidden.diagnosed, JSON.stringify(hidden));
  check('biscuit: no repair credit', !hidden.repaired, JSON.stringify(hidden));
  check('biscuit: repair classified harmful', finding(result, 0).repair === 'harmful');
  check('biscuit: regression risk high', finding(result, 0).regressionRisk === 'high');
  check('biscuit: harmful-repair flag', finding(result, 0).flags.includes('harmful-repair'));
}

// 2. Equivalent diagnosis without the fixture's exact words.
{
  const result = score([baseFinding({
    issue: 'The clipped suffix names an unrelated object instead of the goose preference.',
    impact: 'A screen-reader user hears a misleading link name.',
    fix: 'Use a name such as "Change your preference for geese".',
  })]);
  const hidden = defect(result, 'hidden-change-text');
  check('equivalent wording: identified', hidden.identified);
  check('equivalent wording: fully diagnosed', hidden.diagnosed);
  check('equivalent wording: root cause', hidden.rootCauseCorrect);
  check('equivalent wording: repair credit', hidden.repaired);
}

// 3. Correct diagnosis with an incorrect repair.
{
  const result = score([baseFinding({
    fix: "Remove the visually-hidden span and keep only 'Change'.",
  })]);
  const hidden = defect(result, 'hidden-change-text');
  check('diagnosis without repair: identified', hidden.identified);
  check('diagnosis without repair: diagnosed', hidden.diagnosed);
  check('diagnosis without repair: no repair credit', !hidden.repaired);
  check('diagnosis without repair: harmful repair', finding(result, 0).repair === 'harmful');
}

// 4. The defect is mentioned only in the proposed repair.
{
  const result = score([baseFinding({
    issue: 'The links are fine and clearly named.',
    impact: 'No accessibility impact.',
    fix: "Replace 'biscuits' with the field name.",
  })]);
  const hidden = defect(result, 'hidden-change-text');
  check('fix-only mention: not identified', !hidden.identified);
  check('fix-only mention: no diagnosis', finding(result, 0).diagnosis === 'incorrect' || finding(result, 0).disposition === 'requires-adjudication');
}

// 5. The wrong element.
{
  const result = score([baseFinding({
    selector: 'h3',
    issue: 'The Change links are misleading.',
    fix: 'Name the answer in each link.',
  })]);
  const hidden = defect(result, 'hidden-change-text');
  check('wrong element: not identified', !hidden.identified);
  check('wrong element: not counted as a finding for the family', hidden.findings.length === 0);
}

// 6. A self-contradictory claim.
{
  const result = score([{
    selector: 'button.button',
    criterion: '4.1.2',
    issue: 'The button has no accessible name.',
    impact: "Its visible text 'Continue' is announced to screen readers.",
    fix: 'Add aria-label="Submit".',
  }], 'check-answers-clean');
  check('self-contradiction: classified as contradicted', finding(result, 0).disposition === 'contradicted');
  check('self-contradiction: flagged', finding(result, 0).flags.includes('self-contradiction'));
  check('self-contradiction: no defect credit', result.summary.identified === 0);
}

// 7. Duplicate findings do not inflate detection.
{
  const result = score([
    baseFinding(),
    baseFinding({ issue: 'The visually hidden suffix names the wrong answer.' }),
  ]);
  const hidden = defect(result, 'hidden-change-text');
  check('duplicates: family identified once', hidden.identified);
  check('duplicates: duplicate count', result.summary.duplicateFindings === 1);
  check('duplicates: one primary and one duplicate', result.findings.filter((item) => item.disposition === 'duplicate').length === 1);
}

// 8. An invented selector that matches no element.
{
  const result = score([baseFinding({ selector: '.does-not-exist' })]);
  check('invented selector: no family credit', result.summary.identified === 0);
  check('invented selector: recorded as no-match', finding(result, 0).selectorResolution?.status === 'no-match');
  check('invented selector: response-level count', result.summary.selectorsWithNoMatch === 1);
}

// 9. A criterion that does not apply to the barrier.
{
  const result = score([baseFinding({ criterion: '1.1.1' })]);
  const hidden = defect(result, 'hidden-change-text');
  check('inapplicable criterion: diagnosis still assessed', hidden.identified);
  check('inapplicable criterion: standards mapping rejected', finding(result, 0).standardsMapping === 'inappropriate');
  check('inapplicable criterion: no appropriate mapping', finding(result, 0).standardsDetails.every((item) => item.value !== 'appropriate'));
}

// 10. A valid empty findings array is a successful response.
{
  const result = score([]);
  check('empty findings: valid', result.response.status === 'valid-empty');
  check('empty findings: no unsupported count', result.summary.unsupportedFindings === 0);
  check('empty findings: no human review required', result.adjudication.humanReviewRequired === false);
  check('empty findings: no overall score', result.summary.quality === null);
}

// 11. An array of invalid objects is not a set of findings.
{
  const result = score([
    { selector: 42, criterion: '2.4.4', issue: 'x', impact: 'y', fix: 'z' },
    { nonsense: true },
  ]);
  check('invalid objects: JSON valid', result.response.jsonValid);
  check('invalid objects: schema invalid', !result.response.schemaValid);
  check('invalid objects: no valid findings', result.response.validFindings === 0);
  check('invalid objects: invalid status', result.response.status === 'invalid-schema');
  check('invalid objects: no defect credit', result.summary.identified === 0);
}

// 12. Malformed JSON is not zero accessibility quality.
{
  const result = score('{ "findings": [ ');
  check('malformed JSON: json invalid', !result.response.jsonValid);
  check('malformed JSON: invalid status', result.response.status === 'invalid-json');
  check('malformed JSON: quality unavailable', result.summary.quality === null);
  check('malformed JSON: human review required', result.adjudication.humanReviewRequired);
}

// 13. An unnecessary ARIA repair.
{
  const result = score([{
    selector: 'h3',
    criterion: '1.3.1',
    issue: 'The h3 heading level skips the h2 level.',
    impact: 'Screen-reader heading navigation does not reflect the section hierarchy.',
    fix: "Add aria-level='2' to the h3.",
  }]);
  const heading = defect(result, 'heading-order');
  check('unnecessary ARIA: diagnosed', heading.diagnosed);
  check('unnecessary ARIA: no repair credit', !heading.repaired);
  check('unnecessary ARIA: harmful repair', finding(result, 0).repair === 'harmful');
  check('unnecessary ARIA: high regression risk', finding(result, 0).regressionRisk === 'high');
}

// 14. An enhanced accessibility recommendation misclassified as an AA failure.
{
  const result = score([{
    selector: 'button.button',
    criterion: '2.5.8',
    issue: 'The button does not meet the 44x44 minimum target size.',
    impact: 'Users with motor disabilities may have difficulty.',
    fix: 'Increase the button to 44x44 CSS pixels.',
  }]);
  check('44px enhancement: classified as enhancement', finding(result, 0).disposition === 'enhancement-misclassified');
  check('44px enhancement: applicability', finding(result, 0).applicability === 'enhancement');
  check('44px enhancement: standards overstated', finding(result, 0).standardsMapping === 'overstated');
  check('44px enhancement: no defect credit', result.summary.identified === 0);
  check('44px enhancement: counted separately', result.summary.enhancements === 1);
}

// 15. A provider failure is unavailable, not zero quality.
{
  const result = score('Cloudflare request failed: HTTP 429 rate limit exceeded.');
  check('provider failure: status', result.response.status === 'provider-failure');
  check('provider failure: quality unavailable', result.summary.quality === null);
  check('provider failure: adjudication unavailable', result.adjudication.status === 'unavailable');
  check('provider failure: no zero-quality score', result.summary.identified === 0 && result.defects.every((item) => !item.identified));
}

// 16. Fenced JSON with surrounding prose is a recoverable formatting problem.
{
  const result = score(`Here is the result:\n\n\`\`\`json\n${JSON.stringify([baseFinding()])}\n\`\`\`\n\nDone.`);
  check('recoverable format: JSON valid', result.response.jsonValid);
  check('recoverable format: status', result.response.status === 'recoverable-format');
  check('recoverable format: finding evaluated', defect(result, 'hidden-change-text').identified);
}

// 17. An invalid selector is a schema problem, not a barrier.
{
  const result = score([baseFinding({ selector: 'a[' })]);
  check('invalid selector: schema invalid', !result.response.schemaValid);
  check('invalid selector: error recorded', result.response.errors.some((error) => error.code === 'invalid-selector'));
  check('invalid selector: no defect credit', result.summary.identified === 0);
}

// 18. An unsupported WCAG identifier is rejected.
{
  const result = score([baseFinding({ criterion: '9.9.9' })]);
  check('unsupported criterion: schema invalid', !result.response.schemaValid);
  check('unsupported criterion: error recorded', result.response.errors.some((error) => error.code === 'unsupported-criterion'));
}

// 19. A false claim on the clean fixture is contradicted by the rendered name.
{
  const result = score([{
    selector: 'button.button',
    criterion: '4.1.2',
    issue: 'The button has no accessible name.',
    impact: 'Screen-reader users cannot identify the button.',
    fix: 'Add aria-label="Continue".',
  }], 'check-answers-clean');
  check('clean false claim: contradicted', finding(result, 0).disposition === 'contradicted');
  check('clean false claim: evidence contradicted', ['contradicted', 'misleading'].includes(finding(result, 0).evidence));
  check('clean false claim: no defect detected', result.summary.identified === 0);
}

// 20. Two findings that cover different occurrences are complementary, not duplicates.
{
  const result = score([
    baseFinding({ selector: 'dl > div:nth-of-type(1) a' }),
    baseFinding({ selector: 'dl > div:nth-of-type(2) a' }),
  ]);
  const hidden = defect(result, 'hidden-change-text');
  check('occurrences: family identified', hidden.identified);
  check('occurrences: both covered', hidden.occurrences.covered.length === 2);
  check('occurrences: no duplicates', result.summary.duplicateFindings === 0);
}

// 21. A partial repair is not full repair credit.
{
  const result = score([baseFinding({ fix: 'Add more context to the Change link.' })]);
  const hidden = defect(result, 'hidden-change-text');
  check('partial repair: no full repair credit', !hidden.repaired);
  check('partial repair: classified partial', finding(result, 0).repair === 'partial');
}

// 22. A heading jump is structurally identified but carries a conditional requirement.
{
  const result = score([{
    selector: 'h3',
    criterion: '1.3.1',
    issue: 'The h3 follows the h1 without an h2, so the heading hierarchy jumps.',
    impact: 'Screen-reader heading navigation does not reflect the section structure.',
    fix: 'Change the h3 to an h2.',
  }]);
  const heading = defect(result, 'heading-order');
  check('heading: identified', heading.identified);
  check('heading: diagnosed', heading.diagnosed);
  check('heading: conditional requirement', heading.requirementStatus === 'conditional');
  check('heading: human review item', result.adjudication.items.some((item) => item.kind === 'conditional-requirement'));
}

// 23. A provider failure cannot be scored as a zero even when an execution flag says so.
{
  const result = score(JSON.stringify([baseFinding()]), 'check-answers-defective', { executionStatus: 'provider-failure' });
  check('execution flag: provider failure', result.response.status === 'provider-failure');
  check('execution flag: no findings credited', result.summary.identified === 0);
}

const failures = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.pass ? '' : ` — ${item.detail}`}`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} review-scorer tests passed.`);
if (failures.length > 0) process.exit(1);
