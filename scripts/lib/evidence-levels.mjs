// Evidence levels for accessibility claims and remediations.
//
// The point of this module is narrow: stop an inferred, static or automated
// observation from being described as a reproduced behavioural defect, and stop
// a proposed repair from being described as tested or independently reproduced.
//
// This is not a conformance scorer and does not decide whether a finding is
// correct. It checks whether the recorded evidence is capable of supporting the
// level claimed.

export const OBSERVATION_LEVELS = Object.freeze([
  {
    id: 'suspected',
    label: 'Suspected accessibility defect',
    definition: 'A hypothesis that needs a source read, a scan or a test. It is not a finding yet.',
    requires: ['rationale'],
    supportsBrowserClaim: false,
  },
  {
    id: 'static',
    label: 'Statically identified defect',
    definition: 'A defect visible in source, markup, configuration, CSS or a diff, without executing the page.',
    requires: ['location', 'inspected'],
    supportsBrowserClaim: false,
  },
  {
    id: 'automated',
    label: 'Automatically detected defect',
    definition: 'A rule-based tool reported the condition within a stated scope. It is evidence within that scope, not proof of conformance or user impact.',
    requires: ['tool', 'toolVersion', 'ruleIds', 'scope', 'result'],
    supportsBrowserClaim: false,
  },
  {
    id: 'reproduced',
    label: 'Reproduced behavioural defect',
    definition: 'The starting state and interaction sequence were executed and the expected and actual behaviour were observed in a named environment.',
    requires: [
      'startState', 'interaction', 'expected', 'actual', 'environment',
      'requirement', 'userImpact', 'limitations',
    ],
    supportsBrowserClaim: true,
  },
  {
    id: 'human-verified',
    label: 'Human-verified defect',
    definition: 'A person examined the evidence and recorded a verdict. A person repeating a test is not the same as research with disabled people.',
    requires: ['reviewer', 'method', 'date', 'record', 'limitations'],
    supportsBrowserClaim: true,
  },
  {
    id: 'assistive-technology',
    label: 'Assistive-technology finding',
    definition: 'A named assistive technology, version, browser and operating system were used to complete a stated task and the output was recorded.',
    requires: [
      'assistiveTechnology', 'browser', 'operatingSystem', 'task', 'observed',
      'requirement', 'limitations',
    ],
    supportsBrowserClaim: true,
  },
  {
    id: 'disabled-user-research',
    label: 'Research involving disabled people',
    definition: 'A study with disabled participants examined the experience in context. It is not a standards conformance claim.',
    requires: ['study', 'method', 'participants', 'date', 'limitations'],
    supportsBrowserClaim: true,
  },
]);

export const OBSERVATION_LEVEL_IDS = Object.freeze(OBSERVATION_LEVELS.map((level) => level.id));

export const REMEDIATION_STATUSES = Object.freeze([
  {
    id: 'proposed',
    label: 'Proposed remediation',
    definition: 'A repair or decision has been described but not executed or tested.',
    requires: ['description'],
  },
  {
    id: 'tested',
    label: 'Tested remediation',
    definition: 'The repair was executed against the same test conditions as the baseline and the result was recorded.',
    requires: ['testId', 'environment', 'result'],
  },
  {
    id: 'independently-reproduced',
    label: 'Independently reproduced remediation',
    definition: 'Someone other than the author reproduced the result from the recorded evidence. An AI review does not satisfy independence.',
    requires: ['reproducedBy', 'testId', 'environment', 'evidence'],
  },
]);

export const REMEDIATION_STATUS_IDS = Object.freeze(REMEDIATION_STATUSES.map((status) => status.id));

export const REMEDIATION_DECISIONS = Object.freeze([
  'repair',
  'no-change',
  'request-human-evaluation',
  'upstream-update',
  'design-system-correction',
  'content-change',
  'reject-remediation',
  'insufficient-evidence',
]);

export const TEST_STATUSES = Object.freeze(['passed', 'failed', 'not-run', 'blocked', 'errored']);

export const TEST_TYPES = Object.freeze([
  'browser', 'axe', 'static', 'unit', 'manual', 'assistive-technology', 'research',
]);

const LEVEL_BY_ID = new Map(OBSERVATION_LEVELS.map((level) => [level.id, level]));
const STATUS_BY_ID = new Map(REMEDIATION_STATUSES.map((status) => [status.id, status]));

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function missingFields(object, fields) {
  return fields.filter((field) => {
    const value = object?.[field];
    if (Array.isArray(value)) return value.length === 0;
    if (isObject(value)) return Object.keys(value).length === 0;
    return !isNonEmptyString(value);
  });
}

function addIssue(issues, code, path, message) {
  issues.push({ code, path, message });
}

function requireObject(value, path, issues) {
  if (!isObject(value)) {
    addIssue(issues, 'invalid-object', path, 'must be an object');
    return false;
  }
  return true;
}

function requireNonEmptyString(value, path, issues) {
  if (!isNonEmptyString(value)) {
    addIssue(issues, 'missing-field', path, 'must be a non-empty string');
    return false;
  }
  return true;
}

function requireStringArray(value, path, issues, { allowEmpty = false } = {}) {
  if (!Array.isArray(value) || value.some((item) => !isNonEmptyString(item))) {
    addIssue(issues, 'invalid-array', path, 'must be an array of non-empty strings');
    return false;
  }
  if (!allowEmpty && value.length === 0) {
    addIssue(issues, 'empty-array', path, 'must contain at least one item');
    return false;
  }
  return true;
}

export function getObservationLevel(id) {
  return LEVEL_BY_ID.get(id) ?? null;
}

export function getRemediationStatus(id) {
  return STATUS_BY_ID.get(id) ?? null;
}

// The wording rule is deliberately conservative. It catches the common
// overclaim without trying to be a natural-language classifier.
const STRONG_CLAIM_WORDS = /\b(reproduced|reproducible|confirmed in (?:a |the )?browser|verified in (?:a |the )?browser|tested with (?:a )?screen reader|proven)\b/i;

export function validateClaim(claim, { path = 'claim' } = {}) {
  const issues = [];
  if (!requireObject(claim, path, issues)) return issues;

  requireNonEmptyString(claim.id, `${path}.id`, issues);
  requireNonEmptyString(claim.statement, `${path}.statement`, issues);
  const level = getObservationLevel(claim.level);
  if (!level) {
    addIssue(issues, 'unknown-level', `${path}.level`, `must be one of: ${OBSERVATION_LEVEL_IDS.join(', ')}`);
    return issues;
  }

  if (!requireObject(claim.evidence, `${path}.evidence`, issues)) return issues;
  const required = level.requires.filter((field) => field !== 'limitations');
  for (const field of missingFields(claim.evidence, required)) {
    addIssue(issues, 'missing-evidence', `${path}.evidence.${field}`, `${level.id} requires ${field}`);
  }
  if (level.requires.includes('limitations') && !Array.isArray(claim.evidence.limitations)) {
    addIssue(
      issues,
      'missing-evidence',
      `${path}.evidence.limitations`,
      `${level.id} requires limitations to be recorded (an empty array is allowed only when none are known)`,
    );
  }

  if (level.id === 'reproduced') {
    requireObject(claim.evidence.environment, `${path}.evidence.environment`, issues);
    if (isObject(claim.evidence.environment)) {
      for (const field of ['browser', 'version']) {
        requireNonEmptyString(claim.evidence.environment[field], `${path}.evidence.environment.${field}`, issues);
      }
    }
    requireStringArray(claim.evidence.limitations, `${path}.evidence.limitations`, issues, { allowEmpty: true });
  }

  if (level.id === 'human-verified') {
    if (isObject(claim.evidence.reviewer)) {
      requireNonEmptyString(claim.evidence.reviewer.name, `${path}.evidence.reviewer.name`, issues);
      if (claim.evidence.reviewer.type !== 'human') {
        addIssue(
          issues,
          'non-human-verification',
          `${path}.evidence.reviewer.type`,
          'human-verified requires a human reviewer; an AI review is a hypothesis source, not human verification',
        );
      }
    }
    requireStringArray(claim.evidence.limitations, `${path}.evidence.limitations`, issues, { allowEmpty: true });
  }

  if (level.id === 'assistive-technology') {
    requireObject(claim.evidence.assistiveTechnology, `${path}.evidence.assistiveTechnology`, issues);
    if (isObject(claim.evidence.assistiveTechnology)) {
      for (const field of ['name', 'version']) {
        requireNonEmptyString(
          claim.evidence.assistiveTechnology[field],
          `${path}.evidence.assistiveTechnology.${field}`,
          issues,
        );
      }
    }
    requireStringArray(claim.evidence.limitations, `${path}.evidence.limitations`, issues, { allowEmpty: true });
  }

  if (level.id === 'disabled-user-research') {
    requireStringArray(claim.evidence.limitations, `${path}.evidence.limitations`, issues, { allowEmpty: true });
  }

  if (!level.supportsBrowserClaim && STRONG_CLAIM_WORDS.test(claim.statement)) {
    addIssue(
      issues,
      'wording-stronger-than-evidence',
      `${path}.statement`,
      `a ${level.id} claim must not use reproduced or browser-tested wording`,
    );
  }

  return issues;
}

export function validateRemediation(remediation, { path = 'remediation', tests = [] } = {}) {
  const issues = [];
  if (!requireObject(remediation, path, issues)) return issues;

  requireNonEmptyString(remediation.id, `${path}.id`, issues);
  const status = getRemediationStatus(remediation.status);
  if (!status) {
    addIssue(issues, 'unknown-status', `${path}.status`, `must be one of: ${REMEDIATION_STATUS_IDS.join(', ')}`);
    return issues;
  }

  if (remediation.decision != null && !REMEDIATION_DECISIONS.includes(remediation.decision)) {
    addIssue(issues, 'unknown-decision', `${path}.decision`, `must be one of: ${REMEDIATION_DECISIONS.join(', ')}`);
  }

  for (const field of missingFields(remediation, status.requires)) {
    addIssue(issues, 'missing-field', `${path}.${field}`, `${status.id} requires ${field}`);
  }

  if (status.id === 'tested' || status.id === 'independently-reproduced') {
    const test = tests.find((item) => item.id === remediation.testId);
    if (!test) {
      addIssue(issues, 'unknown-test', `${path}.testId`, `no test with id ${remediation.testId}`);
    } else if (test.status !== 'passed') {
      addIssue(issues, 'test-not-passed', `${path}.testId`, `test ${test.id} is ${test.status}, not passed`);
    }
  }

  if (status.id === 'independently-reproduced') {
    if (isObject(remediation.reproducedBy) && remediation.reproducedBy.type === 'ai') {
      addIssue(
        issues,
        'ai-not-independent',
        `${path}.reproducedBy.type`,
        'an AI review does not make a result independently reproduced',
      );
    }
    requireStringArray(remediation.limitations ?? [], `${path}.limitations`, issues, { allowEmpty: true });
  }

  return issues;
}

export function validateTest(test, { path = 'test' } = {}) {
  const issues = [];
  if (!requireObject(test, path, issues)) return issues;

  requireNonEmptyString(test.id, `${path}.id`, issues);
  if (!TEST_TYPES.includes(test.type)) {
    addIssue(issues, 'unknown-test-type', `${path}.type`, `must be one of: ${TEST_TYPES.join(', ')}`);
  }
  if (!TEST_STATUSES.includes(test.status)) {
    addIssue(issues, 'unknown-test-status', `${path}.status`, `must be one of: ${TEST_STATUSES.join(', ')}`);
  }

  if (test.status === 'not-run' || test.status === 'blocked' || test.status === 'errored') {
    requireNonEmptyString(test.reason ?? test.error, `${path}.reason`, issues);
  }

  if (test.mutation != null) {
    if (!requireObject(test.mutation, `${path}.mutation`, issues)) return issues;
    requireNonEmptyString(test.mutation.intendedDefect, `${path}.mutation.intendedDefect`, issues);
    if (test.mutation.run !== true) {
      addIssue(issues, 'mutation-not-run', `${path}.mutation.run`, 'mutation sensitivity requires the mutation to be run');
    }
    if (typeof test.mutation.detected !== 'boolean') {
      addIssue(issues, 'invalid-mutation-result', `${path}.mutation.detected`, 'must be true or false; false records a test gap');
    }
  }

  return issues;
}

export function validateEvaluationRecord(record) {
  const issues = [];
  if (!requireObject(record, 'record', issues)) return issues;

  if (record.schemaVersion !== '1') {
    addIssue(issues, 'unknown-schema', 'record.schemaVersion', 'must be "1"');
  }
  requireNonEmptyString(record.id, 'record.id', issues);
  requireNonEmptyString(record.scenario, 'record.scenario', issues);
  requireObject(record.revisions, 'record.revisions', issues);
  if (isObject(record.revisions)) {
    requireNonEmptyString(record.revisions.start, 'record.revisions.start', issues);
    if (typeof record.revisions.dirty !== 'boolean') {
      addIssue(issues, 'missing-field', 'record.revisions.dirty', 'must be true or false; record uncommitted starting state');
    }
  }
  requireObject(record.provenance, 'record.provenance', issues);
  if (isObject(record.provenance)) {
    requireNonEmptyString(record.provenance.producer, 'record.provenance.producer', issues);
    requireNonEmptyString(record.provenance.generatedAt, 'record.provenance.generatedAt', issues);
  }
  requireStringArray(record.limitations ?? [], 'record.limitations', issues, { allowEmpty: false });
  requireStringArray(record.conditions ?? [], 'record.conditions', issues, { allowEmpty: true });

  const tests = Array.isArray(record.tests) ? record.tests : [];
  const claims = Array.isArray(record.claims) ? record.claims : [];
  const remediations = Array.isArray(record.remediations) ? record.remediations : [];

  if (!Array.isArray(record.tests)) addIssue(issues, 'invalid-array', 'record.tests', 'must be an array');
  if (!Array.isArray(record.claims)) addIssue(issues, 'invalid-array', 'record.claims', 'must be an array');
  if (!Array.isArray(record.remediations)) addIssue(issues, 'invalid-array', 'record.remediations', 'must be an array');

  const seen = { claims: new Set(), tests: new Set(), remediations: new Set() };
  for (const [index, claim] of claims.entries()) {
    const claimIssues = validateClaim(claim, { path: `record.claims[${index}]` });
    issues.push(...claimIssues);
    if (isNonEmptyString(claim.id)) {
      if (seen.claims.has(claim.id)) addIssue(issues, 'duplicate-id', `record.claims[${index}].id`, 'duplicate claim id');
      seen.claims.add(claim.id);
    }
  }

  for (const [index, test] of tests.entries()) {
    issues.push(...validateTest(test, { path: `record.tests[${index}]` }));
    if (isNonEmptyString(test.id)) {
      if (seen.tests.has(test.id)) addIssue(issues, 'duplicate-id', `record.tests[${index}].id`, 'duplicate test id');
      seen.tests.add(test.id);
    }
  }

  for (const [index, remediation] of remediations.entries()) {
    issues.push(...validateRemediation(remediation, {
      path: `record.remediations[${index}]`,
      tests,
    }));
    if (isNonEmptyString(remediation.id)) {
      if (seen.remediations.has(remediation.id)) {
        addIssue(issues, 'duplicate-id', `record.remediations[${index}].id`, 'duplicate remediation id');
      }
      seen.remediations.add(remediation.id);
    }
  }

  const humanClaims = claims.filter((claim) => claim.level === 'human-verified');
  if (humanClaims.length > 0 && !isObject(record.humanReview)) {
    addIssue(issues, 'missing-human-review', 'record.humanReview', 'human-verified claims require a humanReview record');
  }
  if (isObject(record.humanReview) && record.humanReview.reviewerType === 'ai') {
    addIssue(issues, 'ai-not-human', 'record.humanReview.reviewerType', 'an AI review is not a humanReview record');
  }

  return issues;
}

export function summarizeEvidence(record) {
  const claims = Array.isArray(record.claims) ? record.claims : [];
  const tests = Array.isArray(record.tests) ? record.tests : [];
  const remediations = Array.isArray(record.remediations) ? record.remediations : [];

  const byLevel = Object.fromEntries(OBSERVATION_LEVEL_IDS.map((id) => [id, 0]));
  for (const claim of claims) {
    if (byLevel[claim.level] != null) byLevel[claim.level] += 1;
  }

  const testCounts = Object.fromEntries(TEST_STATUSES.map((id) => [id, 0]));
  for (const test of tests) {
    if (testCounts[test.status] != null) testCounts[test.status] += 1;
  }

  const mutations = tests.filter((test) => test.mutation != null);
  return {
    claims: claims.length,
    claimsByLevel: byLevel,
    tests: tests.length,
    testsByStatus: testCounts,
    mutations: {
      run: mutations.filter((test) => test.mutation.run === true).length,
      detected: mutations.filter((test) => test.mutation.run === true && test.mutation.detected === true).length,
      surviving: mutations.filter((test) => test.mutation.run === true && test.mutation.detected === false).length,
      notRun: mutations.filter((test) => test.mutation.run !== true).length,
    },
    remediations: remediations.length,
    remediationByStatus: Object.fromEntries(
      REMEDIATION_STATUS_IDS.map((id) => [id, remediations.filter((item) => item.status === id).length]),
    ),
    // A not-run or blocked test is not a pass. Keep this derived value visible
    // so a report cannot quietly turn an unexecuted test into a green result.
    executed: testCounts.passed + testCounts.failed,
    unexecuted: testCounts['not-run'] + testCounts.blocked + testCounts.errored,
  };
}
