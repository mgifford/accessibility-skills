// Validation and coverage for the engineering evaluation layer.
//
// This is a contract layer, not a model runner and not a conformance scorer. It
// checks that scenarios, expectations and assertions are internally consistent
// and that a coverage report can be generated from them.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ENGINEERING_ROOT = path.join(repoRoot, 'evals', 'engineering');

export const LEVELS = [
  'normative-AA',
  'AAA-opportunity',
  'best-practice',
  'preference',
  'engineering',
  'informational',
];
export const ASSESSMENTS = ['automated', 'assisted', 'manual', 'mixed'];
export const DOMAINS = ['A', 'B', 'C', 'D'];

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isSemver(value) {
  return typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value);
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function issue(list, code, at, message) {
  list.push({ code, path: at, message });
}

export function loadEngineering(root = ENGINEERING_ROOT) {
  const methodology = readJson(path.join(root, 'methodology.json'));
  const expectations = readJson(path.join(root, 'expectations.json'));
  const contracts = [];
  const assertions = [];
  const scenarioDirs = ['theme-aware-website', 'dynamic-form'];

  for (const id of scenarioDirs) {
    const dir = path.join(root, 'scenarios', id);
    contracts.push({ dir, id, contract: readJson(path.join(dir, 'contract.json')) });
    assertions.push({
      id,
      catalogue: readJson(path.join(root, 'assertions', `${id}.json`)),
    });
  }

  const profile = readJson(path.join(root, 'profiles', 'example-model.json'));
  const behaviour = readJson(path.join(root, 'behaviour', 'assertions.json'));
  return { root, methodology, expectations, contracts, assertions, profile, behaviour };
}

export function validateMethodology(methodology) {
  const issues = [];
  if (!isObject(methodology)) {
    issue(issues, 'invalid-object', 'methodology', 'must be an object');
    return issues;
  }
  if (methodology.schemaVersion !== '1.0.0') issue(issues, 'schema', 'methodology.schemaVersion', 'must be 1.0.0');
  if (!isSemver(methodology.version)) issue(issues, 'version', 'methodology.version', 'must be semver');
  if (!Array.isArray(methodology.domains) || methodology.domains.length !== 4) {
    issue(issues, 'domains', 'methodology.domains', 'must contain four domains');
  } else {
    const ids = new Set(methodology.domains.map((domain) => domain.id));
    for (const id of DOMAINS) if (!ids.has(id)) issue(issues, 'domain-missing', 'methodology.domains', `missing domain ${id}`);
  }
  if (!isObject(methodology.resultStatuses)) issue(issues, 'result-statuses', 'methodology.resultStatuses', 'must be an object');
  if (!Array.isArray(methodology.provenanceRequired) || methodology.provenanceRequired.length < 10) {
    issue(issues, 'provenance', 'methodology.provenanceRequired', 'must list the required provenance fields');
  }
  if (!Array.isArray(methodology.conditions?.interventions) || methodology.conditions.interventions.length < 7) {
    issue(issues, 'interventions', 'methodology.conditions.interventions', 'must describe the planned interventions');
  }
  if (!Array.isArray(methodology.guidanceReductionPreconditions) || methodology.guidanceReductionPreconditions.length < 5) {
    issue(issues, 'reduction', 'methodology.guidanceReductionPreconditions', 'must list the preconditions for reducing guidance');
  }
  return issues;
}

export function validateExpectations(registry) {
  const issues = [];
  if (registry?.schemaVersion !== '1.0.0') issue(issues, 'schema', 'expectations.schemaVersion', 'must be 1.0.0');
  const expectations = Array.isArray(registry?.expectations) ? registry.expectations : [];
  if (expectations.length === 0) issue(issues, 'empty', 'expectations.expectations', 'must not be empty');
  const seen = new Set();
  for (const [index, expectation] of expectations.entries()) {
    const at = `expectations[${index}]`;
    for (const field of ['id', 'title', 'verification', 'applicability', 'guidanceOwner']) {
      if (!isNonEmptyString(expectation?.[field])) issue(issues, 'field', `${at}.${field}`, 'must be a non-empty string');
    }
    if (!isNonEmptyString(expectation?.id)) continue;
    if (seen.has(expectation.id)) issue(issues, 'duplicate', `${at}.id`, 'duplicate expectation id');
    seen.add(expectation.id);
    if (!Array.isArray(expectation.domains) || expectation.domains.length === 0 || expectation.domains.some((domain) => !DOMAINS.includes(domain))) {
      issue(issues, 'domains', `${at}.domains`, 'must use A-D');
    }
    if (!LEVELS.includes(expectation.level)) issue(issues, 'level', `${at}.level`, `must be one of ${LEVELS.join(', ')}`);
    if (!ASSESSMENTS.includes(expectation.assessment)) issue(issues, 'assessment', `${at}.assessment`, `must be one of ${ASSESSMENTS.join(', ')}`);
    if (!Array.isArray(expectation.standards)) issue(issues, 'standards', `${at}.standards`, 'must be an array');
  }
  return issues;
}

export function validateAssertions(catalogue) {
  const issues = [];
  if (catalogue?.schemaVersion !== '1.0.0') issue(issues, 'schema', 'assertions.schemaVersion', 'must be 1.0.0');
  if (catalogue?.status !== 'defined') issue(issues, 'status', 'assertions.status', 'must be defined; executed results belong in run records');
  const assertions = Array.isArray(catalogue?.assertions) ? catalogue.assertions : [];
  if (assertions.length === 0) issue(issues, 'empty', 'assertions.assertions', 'must not be empty');
  const seen = new Set();
  for (const [index, assertion] of assertions.entries()) {
    const at = `assertions[${index}]`;
    for (const field of ['id', 'kind', 'observation', 'expected', 'evidence']) {
      if (!isNonEmptyString(assertion?.[field])) issue(issues, 'field', `${at}.${field}`, 'must be a non-empty string');
    }
    if (assertion?.id) {
      if (seen.has(assertion.id)) issue(issues, 'duplicate', `${at}.id`, 'duplicate assertion id');
      seen.add(assertion.id);
    }
  }
  return issues;
}

export function validateContract(contract, { expectations, assertions, dir }) {
  const issues = [];
  if (contract?.schemaVersion !== '1.0.0') issue(issues, 'schema', 'contract.schemaVersion', 'must be 1.0.0');
  if (!isNonEmptyString(contract?.id)) issue(issues, 'id', 'contract.id', 'must be a non-empty string');
  if (!isSemver(contract?.version)) issue(issues, 'version', 'contract.version', 'must be semver');
  if (contract?.methodologyVersion !== '1.0.0') issue(issues, 'methodology', 'contract.methodologyVersion', 'must match the methodology');
  if (!Array.isArray(contract?.domains) || contract.domains.some((domain) => !DOMAINS.includes(domain))) {
    issue(issues, 'domains', 'contract.domains', 'must use A-D');
  }
  if (!isNonEmptyString(contract?.prompt?.path)) {
    issue(issues, 'prompt', 'contract.prompt.path', 'must be set');
  } else {
    const promptPath = path.join(dir, contract.prompt.path);
    if (!existsSync(promptPath)) {
      issue(issues, 'prompt', 'contract.prompt.path', 'prompt file does not exist');
    } else if (sha256(readFileSync(promptPath, 'utf8')) !== contract.prompt.sha256) {
      issue(issues, 'prompt-hash', 'contract.prompt.sha256', 'does not match the prompt file');
    }
  }
  if (!Array.isArray(contract?.isolation?.withheldFromBaseline) || contract.isolation.withheldFromBaseline.length === 0) {
    issue(issues, 'isolation', 'contract.isolation.withheldFromBaseline', 'must list withheld evaluation material');
  }
  const expectationIds = new Set((expectations.expectations ?? []).map((expectation) => expectation.id));
  const assertionIds = new Set((assertions.assertions ?? []).map((assertion) => assertion.id));
  const requirementIds = new Set();
  const requirements = Array.isArray(contract?.requirements) ? contract.requirements : [];
  if (requirements.length === 0) issue(issues, 'requirements', 'contract.requirements', 'must not be empty');
  for (const [index, requirement] of requirements.entries()) {
    const at = `requirements[${index}]`;
    if (!isNonEmptyString(requirement?.id)) issue(issues, 'id', `${at}.id`, 'must be set');
    if (requirement?.id) {
      if (requirementIds.has(requirement.id)) issue(issues, 'duplicate', `${at}.id`, 'duplicate requirement id');
      requirementIds.add(requirement.id);
    }
    if (!expectationIds.has(requirement?.expectationRef)) issue(issues, 'expectation', `${at}.expectationRef`, 'unknown expectation');
    if (!ASSESSMENTS.includes(requirement?.assessment)) issue(issues, 'assessment', `${at}.assessment`, 'invalid assessment');
    if (!isNonEmptyString(requirement?.applicability)) issue(issues, 'applicability', `${at}.applicability`, 'must state applicability');
    const assertionRef = requirement?.assertionRef;
    if (!isNonEmptyString(assertionRef) || !assertionRef.includes('#')) {
      issue(issues, 'assertion-ref', `${at}.assertionRef`, 'must be <catalogue>#<id>');
    } else {
      const [catalogue, id] = assertionRef.split('#');
      if (catalogue !== `${contract.id}.json`) issue(issues, 'assertion-ref', `${at}.assertionRef`, 'must reference this scenario catalogue');
      if (!assertionIds.has(id)) issue(issues, 'assertion-ref', `${at}.assertionRef`, 'unknown assertion id');
    }
  }
  if (!Array.isArray(contract?.manualRequirements) || contract.manualRequirements.length === 0) {
    issue(issues, 'manual', 'contract.manualRequirements', 'must list manual procedures');
  } else {
    for (const ref of contract.manualRequirements) {
      const [file, anchor] = String(ref).split('#');
      const manualPath = path.join(ENGINEERING_ROOT, file);
      if (!existsSync(manualPath)) {
        issue(issues, 'manual-ref', 'contract.manualRequirements', `missing manual file ${file}`);
      } else if (anchor && !new RegExp(`id=["']${anchor}["']|^#{1,6}\\s+${anchor}\\b`, 'm').test(readFileSync(manualPath, 'utf8'))) {
        issue(issues, 'manual-ref', 'contract.manualRequirements', `missing anchor ${anchor} in ${file}`);
      }
    }
  }
  if (!Array.isArray(contract?.limitations) || contract.limitations.length === 0) {
    issue(issues, 'limitations', 'contract.limitations', 'must record limitations');
  }
  return issues;
}

export function buildCoverage(contracts, expectations) {
  const byExpectation = new Map();
  for (const expectation of expectations.expectations) {
    byExpectation.set(expectation.id, {
      id: expectation.id,
      title: expectation.title,
      level: expectation.level,
      assessment: expectation.assessment,
      scenarios: [],
      assessments: new Set(),
    });
  }
  for (const item of contracts) {
    for (const requirement of item.contract.requirements) {
      const entry = byExpectation.get(requirement.expectationRef);
      if (!entry) continue;
      if (!entry.scenarios.includes(item.id)) entry.scenarios.push(item.id);
      entry.assessments.add(requirement.assessment);
    }
  }
  const coverage = {
    schemaVersion: '1.0.0',
    generatedFrom: contracts.map((item) => ({ scenario: item.id, version: item.contract.version })),
    generated: 'derived from contracts',
    expectations: {},
    summary: {
      expectations: byExpectation.size,
      covered: 0,
      uncovered: [],
      singleScenario: [],
      multipleScenarios: [],
      byAssessment: Object.fromEntries(ASSESSMENTS.map((assessment) => [assessment, 0])),
      byLevel: Object.fromEntries(LEVELS.map((level) => [level, 0])),
      manualRequired: [],
    },
  };
  for (const entry of [...byExpectation.values()].sort((a, b) => a.id.localeCompare(b.id))) {
    const scenarios = entry.scenarios.sort();
    const assessments = [...entry.assessments].sort();
    coverage.expectations[entry.id] = {
      title: entry.title,
      level: entry.level,
      defaultAssessment: entry.assessment,
      assessments,
      scenarios,
      coverage: scenarios.length === 0 ? 'none' : (scenarios.length === 1 ? 'single' : 'multiple'),
    };
    if (scenarios.length === 0) coverage.summary.uncovered.push(entry.id);
    else coverage.summary.covered += 1;
    if (scenarios.length === 1) coverage.summary.singleScenario.push(entry.id);
    if (scenarios.length > 1) coverage.summary.multipleScenarios.push(entry.id);
    coverage.summary.byLevel[entry.level] += 1;
    for (const assessment of assessments) coverage.summary.byAssessment[assessment] += 1;
    if (entry.assessment === 'manual' || entry.assessment === 'mixed') coverage.summary.manualRequired.push(entry.id);
  }
  return coverage;
}

export function validateCoverage(coverage, expectations) {
  const issues = [];
  const known = new Set((expectations.expectations ?? []).map((expectation) => expectation.id));
  for (const id of Object.keys(coverage?.expectations ?? {})) {
    if (!known.has(id)) issue(issues, 'unknown', `coverage.${id}`, 'unknown expectation');
  }
  for (const id of known) {
    if (!coverage?.expectations?.[id]) issue(issues, 'missing', `coverage.${id}`, 'expectation not in coverage map');
  }
  if (coverage?.summary?.covered + coverage?.summary?.uncovered?.length !== known.size) {
    issue(issues, 'summary', 'coverage.summary', 'covered + uncovered must equal the expectation count');
  }
  return issues;
}

export function validateBehaviour(registry, expectations) {
  const issues = [];
  if (registry?.schemaVersion !== '1.0.0') issue(issues, 'schema', 'behaviour.schemaVersion', 'must be 1.0.0');
  if (!Array.isArray(registry?.verificationLevels) || registry.verificationLevels.length < 5) {
    issue(issues, 'levels', 'behaviour.verificationLevels', 'must define the evidence levels');
  }
  const known = new Set((expectations.expectations ?? []).map((expectation) => expectation.id));
  const seen = new Set();
  for (const [index, behaviour] of (registry?.behaviours ?? []).entries()) {
    const at = `behaviours[${index}]`;
    for (const field of ['id', 'label', 'minimumEvidence']) {
      if (!isNonEmptyString(behaviour?.[field])) issue(issues, 'field', `${at}.${field}`, 'must be set');
    }
    if (behaviour?.id) {
      if (seen.has(behaviour.id)) issue(issues, 'duplicate', `${at}.id`, 'duplicate behaviour id');
      seen.add(behaviour.id);
    }
    if (!Array.isArray(behaviour?.evidence) || behaviour.evidence.length === 0) issue(issues, 'evidence', `${at}.evidence`, 'must list evidence');
    for (const ref of behaviour?.expectationRefs ?? []) {
      if (!known.has(ref)) issue(issues, 'expectation', `${at}.expectationRefs`, `unknown expectation ${ref}`);
    }
  }
  return issues;
}

export function validateProfile(profile) {
  const issues = [];
  if (profile?.schemaVersion !== '1.0.0') issue(issues, 'schema', 'profile.schemaVersion', 'must be 1.0.0');
  if (typeof profile?.illustrative !== 'boolean') issue(issues, 'illustrative', 'profile.illustrative', 'must be true or false');
  const modelId = isObject(profile?.model) ? profile.model.id : profile?.model;
  const harnessName = isObject(profile?.harness) ? profile.harness.name : profile?.harness;
  if (!isNonEmptyString(modelId)) issue(issues, 'field', 'profile.model.id', 'must be set');
  if (!isNonEmptyString(harnessName)) issue(issues, 'field', 'profile.harness.name', 'must be set');
  if (!isSemver(profile?.methodologyVersion)) issue(issues, 'field', 'profile.methodologyVersion', 'must be semver');
  if (!isNonEmptyString(profile?.evaluatedAt)) issue(issues, 'field', 'profile.evaluatedAt', 'must be set');
  if (!Array.isArray(profile?.capabilities)) issue(issues, 'capabilities', 'profile.capabilities', 'must be an array');
  if (profile?.score != null) issue(issues, 'score', 'profile.score', 'aggregate scores are not allowed');
  if (!Array.isArray(profile?.limitations) || profile.limitations.length === 0) issue(issues, 'limitations', 'profile.limitations', 'must record limitations');
  return issues;
}

export function validateEngineering(root = ENGINEERING_ROOT) {
  const loaded = loadEngineering(root);
  const issues = [
    ...validateMethodology(loaded.methodology),
    ...validateExpectations(loaded.expectations),
  ];
  for (const item of loaded.assertions) {
    issues.push(...validateAssertions(item.catalogue).map((entry) => ({ ...entry, path: `${item.id}: ${entry.path}` })));
  }
  for (const item of loaded.contracts) {
    issues.push(...validateContract(item.contract, {
      expectations: loaded.expectations,
      assertions: loaded.assertions.find((entry) => entry.id === item.id).catalogue,
      dir: item.dir,
    }).map((entry) => ({ ...entry, path: `${item.id}: ${entry.path}` })));
  }
  const coverage = buildCoverage(loaded.contracts, loaded.expectations);
  issues.push(...validateCoverage(coverage, loaded.expectations));
  const behaviourPath = path.join(root, 'behaviour', 'assertions.json');
  if (existsSync(behaviourPath)) {
    issues.push(...validateBehaviour(readJson(behaviourPath), loaded.expectations).map((entry) => ({ ...entry, path: `behaviour: ${entry.path}` })));
  }
  const profileDir = path.join(root, 'profiles');
  if (existsSync(profileDir)) {
    for (const name of readdirSync(profileDir).filter((file) => file.endsWith('.json') && file !== 'model-profile.schema.json')) {
      const profile = readJson(path.join(profileDir, name));
      issues.push(...validateProfile(profile).map((entry) => ({ ...entry, path: `${name}: ${entry.path}` })));
    }
  }
  return { issues, loaded, coverage };
}

export function markdownCoverage(coverage) {
  const lines = [
    '# Accessibility expectation coverage',
    '',
    `Generated from ${coverage.generatedFrom.length} scenario contracts. Coverage is not evidence of successful implementation.`,
    '',
    '## Summary',
    '',
    `- Expectations: ${coverage.summary.expectations}`,
    `- Covered by at least one scenario: ${coverage.summary.covered}`,
    `- Uncovered: ${coverage.summary.uncovered.length}`,
    `- Covered by one scenario: ${coverage.summary.singleScenario.length}`,
    `- Covered by several scenarios: ${coverage.summary.multipleScenarios.length}`,
    '',
    '| Expectation | Level | Default assessment | Scenarios | Coverage |',
    '|---|---|---|---|---|',
  ];
  for (const [id, entry] of Object.entries(coverage.expectations)) {
    lines.push(`| ${id} | ${entry.level} | ${entry.defaultAssessment} | ${entry.scenarios.join(', ') || '—'} | ${entry.coverage} |`);
  }
  lines.push('', '## Uncovered', '');
  if (coverage.summary.uncovered.length === 0) lines.push('None.');
  else for (const id of coverage.summary.uncovered) lines.push(`- ${id}`);
  lines.push('', '## Manual or mixed assessment', '');
  for (const id of coverage.summary.manualRequired) lines.push(`- ${id}`);
  return `${lines.join('\n')}\n`;
}
