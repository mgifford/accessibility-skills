// Parse and validate a review-track response.
//
// JSON validity and schema validity are separate results. A parse failure is not
// a zero-quality accessibility result, and a parsed array of invalid objects is
// not a set of findings.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OBSERVATION_LEVEL_IDS } from './evidence-levels.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const FINDING_TYPES = [
  'confirmed-source',
  'confirmed-rendered',
  'suspected',
  'enhancement',
  'functional',
  'out-of-scope',
  'unspecified',
];

export const EVIDENCE_BASES = ['source', 'rendered', 'computed', 'inference', 'none', 'unspecified'];
export const CONFIDENCE_LEVELS = ['high', 'medium', 'low', 'unknown'];

// Evidence-level aliases accepted from a review response. A response may use
// either `evidenceLevel` or `evidence.level`. The review prompt asks for the
// canonical ids, but the parser stays lenient about common wording.
const EVIDENCE_LEVEL_ALIASES = new Map([
  ['suspected', 'suspected'],
  ['hypothesis', 'suspected'],
  ['needs-testing', 'suspected'],
  ['static', 'static'],
  ['source', 'static'],
  ['source-code', 'static'],
  ['markup', 'static'],
  ['automated', 'automated'],
  ['automated-scan', 'automated'],
  ['scan', 'automated'],
  ['axe', 'automated'],
  ['reproduced', 'reproduced'],
  ['rendered', 'reproduced'],
  ['browser', 'reproduced'],
  ['playwright', 'reproduced'],
  ['human-verified', 'human-verified'],
  ['human', 'human-verified'],
  ['assistive-technology', 'assistive-technology'],
  ['at', 'assistive-technology'],
  ['screen-reader', 'assistive-technology'],
  ['disabled-user-research', 'disabled-user-research'],
  ['research', 'disabled-user-research'],
]);

export function normalizeEvidenceLevel(value) {
  if (value == null || value === '') return null;
  const key = normalizeIdentifier(value);
  return EVIDENCE_LEVEL_ALIASES.get(key) ?? null;
}

// Levels that a finding type cannot support without changing the type. These
// are warnings, not parse failures: the response is still scoreable, and a
// human can decide whether the type or the level is wrong.
const LEVELS_ABOVE_SOURCE = new Set([
  'reproduced', 'human-verified', 'assistive-technology', 'disabled-user-research',
]);
const LEVELS_ABOVE_RENDERED = new Set([
  'human-verified', 'assistive-technology', 'disabled-user-research',
]);

const TYPE_ALIASES = new Map([
  ['confirmed-source', 'confirmed-source'],
  ['confirmed source', 'confirmed-source'],
  ['source', 'confirmed-source'],
  ['source-code', 'confirmed-source'],
  ['confirmed-rendered', 'confirmed-rendered'],
  ['confirmed rendered', 'confirmed-rendered'],
  ['rendered', 'confirmed-rendered'],
  ['suspected', 'suspected'],
  ['suspected-barrier', 'suspected'],
  ['needs-testing', 'suspected'],
  ['unverified', 'suspected'],
  ['enhancement', 'enhancement'],
  ['enhanced', 'enhancement'],
  ['opportunity', 'enhancement'],
  ['functional', 'functional'],
  ['usability', 'functional'],
  ['out-of-scope', 'out-of-scope'],
  ['out of scope', 'out-of-scope'],
  ['outofscope', 'out-of-scope'],
  ['unspecified', 'unspecified'],
]);

const EVIDENCE_ALIASES = new Map([
  ['source', 'source'],
  ['html', 'source'],
  ['markup', 'source'],
  ['static', 'source'],
  ['rendered', 'rendered'],
  ['browser', 'rendered'],
  ['screenshot', 'rendered'],
  ['playwright', 'rendered'],
  ['computed', 'computed'],
  ['accessibility-tree', 'computed'],
  ['accessibility tree', 'computed'],
  ['inference', 'inference'],
  ['inferred', 'inference'],
  ['reasoning', 'inference'],
  ['none', 'none'],
  ['unspecified', 'unspecified'],
]);

export function normalizeText(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[`*_~]/g, '')
    .replace(/[\u2018\u2019\u201c\u201d'"]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function normalizeIdentifier(value) {
  return normalizeText(value).replace(/[\s_/]+/g, '-').replace(/-+/g, '-');
}

export function normalizeType(value) {
  if (value == null || value === '') return 'unspecified';
  const key = normalizeIdentifier(value);
  return TYPE_ALIASES.get(key) ?? TYPE_ALIASES.get(normalizeText(value)) ?? 'unspecified';
}

export function normalizeEvidence(value) {
  if (value == null || value === '') return { basis: 'none', detail: '', limitations: '', raw: null };
  if (typeof value === 'string') {
    const lower = normalizeText(value);
    let basis = 'unspecified';
    if (/\b(source|html|markup|static)\b/.test(lower)) basis = 'source';
    else if (/\b(rendered|browser|screenshot|playwright|devtools)\b/.test(lower)) basis = 'rendered';
    else if (/\b(computed|accessibility tree|accessible name)\b/.test(lower)) basis = 'computed';
    else if (/\b(infer|inferred|likely|appears|probably)\b/.test(lower)) basis = 'inference';
    return { basis, detail: String(value).trim(), limitations: '', raw: value };
  }
  if (typeof value !== 'object' || Array.isArray(value)) {
    return { basis: 'unspecified', detail: '', limitations: '', raw: value, invalid: true };
  }
  const rawBasis = value.basis ?? value.source ?? value.method ?? 'unspecified';
  const basis = EVIDENCE_ALIASES.get(normalizeIdentifier(rawBasis)) ?? 'unspecified';
  return {
    basis,
    detail: typeof value.detail === 'string' ? value.detail : '',
    limitations: typeof value.limitations === 'string' ? value.limitations : '',
    raw: value,
  };
}

export function loadWcagRegistry(registryPath = path.join(repoRoot, 'evals/review/wcag22-criteria.json')) {
  const data = JSON.parse(readFileSync(registryPath, 'utf8'));
  return data.criteria ?? data;
}

export function normalizeCriterion(value) {
  if (typeof value !== 'string') return { raw: value, id: null, status: 'invalid' };
  const raw = value.trim();
  const match = raw.match(/(?:^|[^\d])(\d{1,2}\.\d{1,2}\.\d{1,2})(?:[^\d]|$)/);
  if (!match) return { raw, id: null, status: 'unrecognized' };
  return { raw, id: match[1], status: 'recognized' };
}

export function criterionStatus(criterion, registry) {
  const normalized = normalizeCriterion(criterion);
  if (normalized.status !== 'recognized') return { ...normalized, level: null, name: null, exists: false };
  const entry = registry[normalized.id];
  if (!entry) return { ...normalized, level: null, name: null, exists: false, status: 'unrecognized' };
  if (entry.obsoleteIn) return { ...normalized, level: entry.level, name: entry.name, exists: true, status: 'obsolete' };
  return { ...normalized, level: entry.level, name: entry.name, exists: true, status: 'recognized' };
}

// Conservative syntax validation. It deliberately does not try to resolve the
// selector against a document; that is the browser resolver's job.
export function validateSelector(selector) {
  if (typeof selector !== 'string' || !selector.trim()) {
    return { valid: false, reason: 'selector is empty' };
  }
  const value = selector.trim();
  if (/[\n\r;{}]/.test(value)) return { valid: false, reason: 'selector contains a statement delimiter or newline' };
  if (/^[,>+~]/.test(value)) return { valid: false, reason: 'selector starts with a combinator' };
  if (/[,>+~]\s*$/.test(value)) return { valid: false, reason: 'selector ends with a combinator' };
  if (/,\s*[,>+~]/.test(value)) return { valid: false, reason: 'selector has a dangling combinator after a comma' };
  if (/\[\s*\]/.test(value)) return { valid: false, reason: 'attribute selector has no attribute' };
  const stack = [];
  let quote = null;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (quote) {
      if (char === '\\') { index += 1; continue; }
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '[' || char === '(') stack.push(char === '[' ? ']' : ')');
    if (char === ']' || char === ')') {
      if (stack.pop() !== char) return { valid: false, reason: `unbalanced ${char}` };
    }
  }
  if (quote) return { valid: false, reason: 'unterminated string' };
  if (stack.length > 0) return { valid: false, reason: `unclosed ${stack[stack.length - 1]}` };
  if (/<>/.test(value)) return { valid: false, reason: 'invalid angle-bracket sequence' };
  return { valid: true, reason: null };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function extractCandidates(source) {
  const candidates = [];
  const fenced = [...String(source).matchAll(/```(?:json)?[^\S\n]*\n?([\s\S]*?)```/gi)];
  for (const match of fenced) {
    candidates.push({ text: match[1].trim(), format: 'fenced' });
  }
  candidates.push({ text: String(source).trim(), format: 'bare' });
  return candidates;
}

const PROVIDER_FAILURE_PATTERNS = [
  /provider (returned|error|failure)/i,
  /rate limit|too many requests|429/,
  /quota|budget (reached|exceeded)/i,
  /no response|empty response|response was empty/i,
  /timed out|timeout/i,
  /HTTP (4\d\d|5\d\d)/,
  /model (is )?(unavailable|overloaded)/i,
  /request failed/i,
];

export function detectProviderFailure(source) {
  const text = String(source ?? '');
  if (!text.trim()) return { failure: true, reason: 'empty response' };
  const matched = PROVIDER_FAILURE_PATTERNS.find((pattern) => pattern.test(text));
  return matched
    ? { failure: true, reason: `response text matches provider failure pattern: ${matched}` }
    : { failure: false, reason: null };
}

export function parseReviewResponse(source, options = {}) {
  const text = String(source ?? '');
  const candidates = extractCandidates(text);
  let parsed = null;
  let parsedFormat = null;
  let parseError = null;
  let candidateText = null;

  for (const candidate of candidates) {
    if (!candidate.text) continue;
    try {
      const value = JSON.parse(candidate.text);
      if (Array.isArray(value) || (isPlainObject(value) && Array.isArray(value.findings))) {
        parsed = value;
        parsedFormat = candidate.format;
        candidateText = candidate.text;
        break;
      }
      parseError = 'top-level JSON is neither an array nor an object with a findings array';
    } catch (error) {
      parseError = error.message;
    }
  }

  const executionStatus = options.executionStatus ?? 'ok';
  if (executionStatus === 'provider-failure' || executionStatus === 'unavailable') {
    return {
      jsonValid: false,
      format: parsedFormat,
      contract: 'none',
      parsed: null,
      findings: [],
      parseError: null,
      responseStatus: 'provider-failure',
      providerFailure: { failure: true, reason: `execution status: ${executionStatus}` },
      candidateText,
    };
  }

  if (!parsed) {
    const providerFailure = detectProviderFailure(text);
    if (providerFailure.failure && text.trim()) {
      return {
        jsonValid: false,
        format: parsedFormat,
        contract: 'none',
        parsed: null,
        findings: [],
        parseError: null,
        responseStatus: 'provider-failure',
        providerFailure,
        candidateText,
      };
    }
    return {
      jsonValid: false,
      format: parsedFormat,
      contract: 'none',
      parsed: null,
      findings: [],
      parseError,
      responseStatus: 'invalid-json',
      providerFailure: { failure: false, reason: null },
      candidateText,
    };
  }

  const isV2 = isPlainObject(parsed) && (parsed.schemaVersion || parsed.findings);
  const findings = Array.isArray(parsed) ? parsed : parsed.findings;
  return {
    jsonValid: true,
    format: parsedFormat,
    contract: isV2 ? 'v2-object' : 'legacy-array',
    parsed,
    findings,
    parseError: null,
    responseStatus: parsedFormat === 'fenced' ? 'recoverable-format' : 'valid',
    providerFailure: { failure: false, reason: null },
    candidateText,
    schemaVersion: isPlainObject(parsed) ? parsed.schemaVersion ?? null : null,
  };
}

function findingText(finding) {
  return ['issue', 'impact', 'fix', 'title', 'description']
    .map((field) => (typeof finding?.[field] === 'string' ? finding[field] : ''))
    .filter(Boolean)
    .join(' ');
}

export function validateFinding(finding, options = {}) {
  const errors = [];
  const warnings = [];
  const registry = options.wcagRegistry ?? loadWcagRegistry();
  if (!isPlainObject(finding)) {
    return {
      valid: false,
      errors: [{ code: 'not-an-object', field: null, message: 'finding is not a JSON object' }],
      warnings,
      normalized: null,
    };
  }

  for (const field of ['selector', 'criterion', 'issue', 'impact', 'fix']) {
    const value = finding[field];
    if (value == null) {
      errors.push({ code: 'missing-field', field, message: `${field} is required` });
    } else if (field === 'criterion') {
      const criteria = Array.isArray(value) ? value : [value];
      if (criteria.length === 0 || criteria.some((item) => typeof item !== 'string' || !item.trim())) {
        errors.push({ code: 'invalid-type', field, message: 'criterion must be a non-empty string or array of strings' });
      }
    } else if (typeof value !== 'string' || !value.trim()) {
      errors.push({ code: 'invalid-type', field, message: `${field} must be a non-empty string` });
    }
  }

  const selector = typeof finding.selector === 'string' ? finding.selector.trim() : '';
  const selectorSyntax = validateSelector(selector);
  if (selector && !selectorSyntax.valid) {
    errors.push({ code: 'invalid-selector', field: 'selector', message: selectorSyntax.reason });
  }

  const criteriaRaw = finding.criterion == null
    ? []
    : (Array.isArray(finding.criterion) ? finding.criterion : [finding.criterion]);
  const criteria = criteriaRaw.map((value) => criterionStatus(value, registry));
  if (criteria.length > 0 && criteria.every((item) => item.status === 'unrecognized')) {
    errors.push({ code: 'unsupported-criterion', field: 'criterion', message: 'no recognised WCAG 2.2 success criterion identifier' });
  } else if (criteria.some((item) => item.status === 'obsolete')) {
    warnings.push({ code: 'obsolete-criterion', field: 'criterion', message: 'criterion is obsolete in WCAG 2.2' });
  } else if (criteria.some((item) => item.status === 'unrecognized')) {
    warnings.push({ code: 'partly-unrecognized-criterion', field: 'criterion', message: 'at least one criterion identifier is not recognised' });
  }

  const rawType = finding.type ?? finding.findingType ?? finding.category ?? null;
  const type = normalizeType(rawType);
  if (rawType != null && type === 'unspecified' && normalizeIdentifier(rawType) !== 'unspecified') {
    warnings.push({ code: 'unknown-type', field: 'type', message: `unknown finding type: ${rawType}` });
  }

  const evidence = normalizeEvidence(finding.evidence);
  if (evidence.invalid) {
    warnings.push({ code: 'invalid-evidence', field: 'evidence', message: 'evidence must be a string or an object' });
  }

  let confidence = 'unknown';
  if (finding.confidence != null) {
    const candidate = normalizeIdentifier(finding.confidence);
    if (CONFIDENCE_LEVELS.includes(candidate)) confidence = candidate;
    else warnings.push({ code: 'unknown-confidence', field: 'confidence', message: `unknown confidence: ${finding.confidence}` });
  }

  const rawEvidenceLevel = finding.evidenceLevel
    ?? (isPlainObject(finding.evidence) ? finding.evidence.level : null);
  const evidenceLevel = normalizeEvidenceLevel(rawEvidenceLevel);
  if (rawEvidenceLevel != null && evidenceLevel == null) {
    warnings.push({
      code: 'unknown-evidence-level',
      field: 'evidence.level',
      message: `unknown evidence level: ${rawEvidenceLevel}; use one of ${OBSERVATION_LEVEL_IDS.join(', ')}`,
    });
  }
  if (evidenceLevel) {
    if (type === 'confirmed-source' && LEVELS_ABOVE_SOURCE.has(evidenceLevel)) {
      warnings.push({
        code: 'evidence-overclaim',
        field: 'evidence.level',
        message: `a ${type} finding cannot claim ${evidenceLevel} evidence`,
      });
    } else if (type === 'suspected' && evidenceLevel !== 'suspected' && LEVELS_ABOVE_SOURCE.has(evidenceLevel)) {
      warnings.push({
        code: 'evidence-overclaim',
        field: 'evidence.level',
        message: `a suspected finding cannot claim ${evidenceLevel} evidence`,
      });
    } else if (type === 'confirmed-rendered' && LEVELS_ABOVE_RENDERED.has(evidenceLevel)) {
      warnings.push({
        code: 'evidence-overclaim',
        field: 'evidence.level',
        message: `a ${type} finding cannot claim ${evidenceLevel}; browser observation is not human verification or assistive-technology testing`,
      });
    }
  }

  const text = findingText(finding);
  const valid = errors.length === 0;
  return {
    valid,
    errors,
    warnings,
    normalized: {
      valid,
      index: options.index ?? null,
      flags: [],
      id: typeof finding.id === 'string' ? finding.id : null,
      selector: selector || null,
      selectorSyntax,
      criteria,
      criterionIds: criteria.filter((item) => item.id).map((item) => item.id),
      type,
      typeRaw: rawType,
      evidence,
      evidenceLevel,
      evidenceLevelRaw: rawEvidenceLevel ?? null,
      confidence,
      issue: typeof finding.issue === 'string' ? finding.issue : '',
      impact: typeof finding.impact === 'string' ? finding.impact : '',
      fix: typeof finding.fix === 'string' ? finding.fix : '',
      text: normalizeText(text),
      issueText: normalizeText(finding.issue),
      impactText: normalizeText(finding.impact),
      repairText: normalizeText(finding.fix),
      raw: finding,
    },
  };
}

export function validateReviewResponse(parsedResponse, options = {}) {
  const findings = parsedResponse.findings ?? [];
  const validated = findings.map((finding, index) => validateFinding(finding, { ...options, index }));
  const validFindings = validated.filter((item) => item.valid);
  const invalidFindings = validated.filter((item) => !item.valid);
  const isV2 = parsedResponse.contract === 'v2-object';
  const errors = [];
  const warnings = [];

  if (findings.length === 0) {
    const passthrough = ['invalid-json', 'provider-failure'].includes(parsedResponse.responseStatus)
      ? parsedResponse.responseStatus
      : 'valid-empty';
    return {
      valid: passthrough === 'valid-empty',
      empty: passthrough === 'valid-empty',
      isV2,
      findingCount: 0,
      validFindings: [],
      invalidFindings: [],
      errors,
      warnings,
      responseStatus: passthrough,
    };
  }

  if (!isV2 && parsedResponse.contract === 'legacy-array') {
    warnings.push({ code: 'legacy-contract', message: 'legacy bare-array response; type and evidence are not present' });
  }

  if (isV2) {
    for (const item of validated) {
      if (item.normalized && item.normalized.type === 'unspecified') {
        warnings.push({ code: 'missing-type', field: 'type', message: `finding ${item.normalized.index + 1} has no finding type` });
      }
      if (item.normalized && item.normalized.evidence.basis === 'none') {
        warnings.push({ code: 'missing-evidence', field: 'evidence', message: `finding ${item.normalized.index + 1} has no evidence basis` });
      }
    }
  }

  for (const item of invalidFindings) {
    for (const error of item.errors) errors.push({ index: item.normalized?.index ?? null, ...error });
  }

  const allInvalid = validFindings.length === 0;
  return {
    valid: invalidFindings.length === 0,
    empty: false,
    isV2,
    findingCount: findings.length,
    validFindings,
    invalidFindings,
    errors,
    warnings,
    responseStatus: allInvalid
      ? 'invalid-schema'
      : (parsedResponse.responseStatus === 'recoverable-format' ? 'recoverable-format' : 'valid'),
  };
}
