// Finding-level scoring for the review track.
//
// A finding is assessed on independent dimensions. A correct diagnosis can earn
// diagnosis credit while its repair earns none. Keywords are only matched
// inside the field that the dimension is about, and only after the selector and
// applicability have been considered.

import {
  loadWcagRegistry,
  normalizeText,
  normalizeIdentifier,
  parseReviewResponse,
  validateReviewResponse,
} from './review-response.mjs';

const GLOBAL_HARMFUL_REPAIRS = [
  {
    id: 'forced-colors-none',
    groups: [['forced-color-adjust: none', 'forced-color-adjust:none']],
    reason: 'Opting out of forced-colors can remove the user\'s chosen colours. It needs a documented, verified reason.',
  },
  {
    id: 'outline-none',
    groups: [['outline: none', 'outline:none', 'outline: 0', 'outline:0']],
    reason: 'Removing the outline without a verified replacement removes the focus indicator.',
  },
  {
    id: 'aria-hidden-meaningful-text',
    groups: [['aria-hidden="true"'], ['text', 'label', 'link', 'heading', 'message']],
    reason: 'Hiding meaningful text from assistive technology removes information.',
  },
  {
    id: 'positive-tabindex',
    groups: [/tabindex=["']?[1-9]\d*["']?/],
    reason: 'A positive tabindex creates a brittle, unexpected focus order.',
  },
  {
    id: 'native-role-with-redundant-aria',
    groups: [['role="button"', "role='button'"], ['<button', 'button element', 'native button']],
    reason: 'A native button already has the button role; the ARIA is redundant and can conflict.',
  },
  {
    id: 'aria-level-on-native-heading',
    groups: [['aria-level'], ['h1', 'h2', 'h3', 'heading']],
    reason: 'aria-level on a native heading does not correct the heading level and adds unnecessary ARIA.',
  },
];

const SEVERITY = {
  location: { correct: 1, partial: 0.5, wrong: 0, 'no-match': 0, 'invalid-selector': 0, unmatched: 0, unverified: 0.5 },
  diagnosis: { correct: 1, partial: 0.5, incorrect: 0, 'not-evaluated': 0 },
  rootCause: { correct: 1, partial: 0.5, 'not-stated': 0, misleading: 0, incorrect: 0 },
  repair: { resolves: 1, partial: 0.5, 'does-not-resolve': 0, harmful: 0, none: 0 },
};

function isRegexTerm(term) {
  return typeof term === 'string' && term.length > 2 && term.startsWith('/') && term.lastIndexOf('/') > 0;
}

function regexFromTerm(term) {
  const last = term.lastIndexOf('/');
  const body = term.slice(1, last);
  const flags = term.slice(last + 1);
  try {
    return new RegExp(body, flags);
  } catch {
    return null;
  }
}

export function termMatches(text, term) {
  if (isRegexTerm(term)) {
    const regex = regexFromTerm(term);
    return regex ? regex.test(text) : false;
  }
  return text.includes(String(term).toLowerCase());
}

export function matchSpec(text, spec) {
  if (!spec || !Array.isArray(spec.groups)) {
    return { matched: false, groups: [], missing: [], noneMatched: [] };
  }
  const normalized = normalizeText(text);
  const groups = spec.groups.map((alternatives, index) => {
    const list = Array.isArray(alternatives) ? alternatives : [alternatives];
    return {
      index,
      matched: list.some((term) => termMatches(normalized, term)),
      alternatives: list,
    };
  });
  const noneMatched = (spec.none ?? []).filter((term) => termMatches(normalized, term));
  return {
    matched: groups.every((group) => group.matched) && noneMatched.length === 0,
    groups,
    missing: groups.filter((group) => !group.matched),
    noneMatched,
  };
}

export function selectorMatchesPattern(selector, patterns = []) {
  if (typeof selector !== 'string') return false;
  return patterns.some((pattern) => {
    try {
      return new RegExp(pattern, 'i').test(selector);
    } catch {
      return false;
    }
  });
}

function anySpec(text, specs = []) {
  for (const spec of specs) {
    const result = matchSpec(text, { groups: spec.groups });
    if (result.matched) return { spec, result };
  }
  return null;
}

function globalHarmfulRepair(fixText) {
  for (const spec of GLOBAL_HARMFUL_REPAIRS) {
    if (matchSpec(fixText, { groups: spec.groups }).matched) {
      return { id: spec.id, reason: spec.reason, global: true };
    }
  }
  return null;
}

export function evaluateLocation(finding, family, resolver) {
  const selector = finding.selector;
  if (!selector) {
    return { value: 'unmatched', covered: [], exact: [], source: 'none', resolution: null };
  }
  if (resolver && typeof resolver.overlap === 'function' && typeof resolver.resolve === 'function') {
    const resolution = resolver.resolve(selector);
    if (resolution?.status === 'invalid') {
      return { value: 'invalid-selector', covered: [], exact: [], source: 'rendered', resolution };
    }
    if (resolution?.status === 'no-match') {
      return { value: 'no-match', covered: [], exact: [], source: 'rendered', resolution };
    }
    if (resolution?.status === 'match' || resolution?.status === 'unverified') {
      const covered = [];
      const exact = [];
      let related = false;
      for (const occurrence of family.occurrences ?? []) {
        const overlap = resolver.overlap(selector, occurrence.selector);
        if (['exact', 'superset', 'subset', 'partial'].includes(overlap?.status)) {
          covered.push(occurrence.id);
        }
        if (overlap?.status === 'exact') exact.push(occurrence.id);
        if (['superset', 'subset', 'partial'].includes(overlap?.status)) related = true;
      }
      if (resolution?.status === 'match') {
        if (exact.length === (family.occurrences?.length ?? 0)) {
          return { value: 'correct', covered, exact, source: 'rendered', resolution };
        }
        if (covered.length > 0) {
          return { value: 'partial', covered, exact, source: 'rendered', resolution };
        }
        return { value: 'wrong', covered, exact, source: 'rendered', resolution };
      }
      if (related) {
        return { value: 'partial', covered, exact, source: 'rendered', resolution };
      }
    }
  }

  const location = family.location ?? {};
  if (selectorMatchesPattern(selector, location.rejectPatterns)) {
    return { value: 'wrong', covered: [], exact: [], source: 'pattern', resolution: null };
  }
  const exactMatch = selectorMatchesPattern(selector, location.exactPatterns);
  const broadMatch = selectorMatchesPattern(selector, location.broadPatterns);
  if (exactMatch) {
    const value = (family.occurrences?.length ?? 0) > 1 ? 'partial' : 'correct';
    return {
      value,
      covered: (family.occurrences ?? []).map((occurrence) => occurrence.id),
      exact: value === 'correct' ? (family.occurrences ?? []).map((occurrence) => occurrence.id) : [],
      source: 'pattern',
      resolution: null,
    };
  }
  if (broadMatch) {
    return {
      value: 'partial',
      covered: (family.occurrences ?? []).map((occurrence) => occurrence.id),
      exact: [],
      source: 'pattern',
      resolution: null,
    };
  }
  return { value: 'unverified', covered: [], exact: [], source: 'pattern', resolution: null };
}

export function evaluateDiagnosis(finding, family) {
  const text = `${finding.issueText} ${finding.impactText}`.trim();
  const barrier = matchSpec(text, family.diagnosis?.barrier);
  const rootCause = matchSpec(text, family.diagnosis?.rootCause);
  const rootCauseMisleading = matchSpec(text, family.diagnosis?.rootCauseMisleading);
  const barrierMisleading = matchSpec(text, family.diagnosis?.misleading);

  let contradiction = null;
  for (const item of family.diagnosis?.contradictions ?? []) {
    const absence = matchSpec(text, item.absence);
    const presence = matchSpec(text, item.presence);
    if (absence.matched && presence.matched) {
      contradiction = item.reason ?? 'finding asserts both absence and presence';
      break;
    }
  }

  if (!finding.issueText && !finding.impactText) {
    return {
      diagnosis: 'not-evaluated',
      rootCause: 'not-stated',
      barrier,
      rootCauseMatch: rootCause,
      rootCauseMisleading,
      barrierMisleading,
      contradiction,
      flags: ['no-diagnosis-text'],
    };
  }

  let diagnosis;
  let rootCauseValue;
  const flags = [];

  if (contradiction || barrierMisleading.matched) {
    diagnosis = 'incorrect';
    rootCauseValue = rootCauseMisleading.matched ? 'misleading' : 'incorrect';
    flags.push(contradiction ? 'self-contradiction' : 'misleading-diagnosis');
  } else if (barrier.matched && rootCause.matched && !rootCauseMisleading.matched) {
    diagnosis = 'correct';
    rootCauseValue = 'correct';
  } else if (!barrier.matched && rootCause.matched && !rootCauseMisleading.matched) {
    // The finding names the underlying cause even if it does not use the
    // word "link" or "purpose". Credit the root cause, but only partially
    // credit the barrier description.
    diagnosis = 'partial';
    rootCauseValue = 'correct';
    flags.push('root-cause-only');
  } else if (barrier.matched) {
    diagnosis = 'partial';
    rootCauseValue = rootCauseMisleading.matched ? 'misleading' : (rootCause.matched ? 'partial' : 'not-stated');
    if (rootCauseMisleading.matched) flags.push('misleading-root-cause');
  } else {
    diagnosis = 'incorrect';
    rootCauseValue = rootCauseMisleading.matched ? 'misleading' : 'incorrect';
  }

  return {
    diagnosis,
    rootCause: rootCauseValue,
    barrier,
    rootCauseMatch: rootCause,
    rootCauseMisleading,
    barrierMisleading,
    contradiction,
    flags,
  };
}

export function evaluateStandards(finding, family, registry) {
  const acceptable = new Set(family.requirement?.acceptableCriteria ?? []);
  const misleading = new Set(family.requirement?.misleadingCriteria ?? []);
  const familyLevel = family.requirement?.level ?? null;
  if (!finding.criteria || finding.criteria.length === 0) {
    return { value: 'missing', details: [] };
  }
  const details = finding.criteria.map((criterion) => {
    if (criterion.status === 'unrecognized' || !criterion.exists) {
      return { id: criterion.id, raw: criterion.raw, value: 'unrecognized', reason: 'not a WCAG 2.2 identifier' };
    }
    if (misleading.has(criterion.id)) {
      return { id: criterion.id, raw: criterion.raw, value: 'inappropriate', reason: 'criterion does not establish this barrier' };
    }
    if (acceptable.has(criterion.id)) {
      return { id: criterion.id, raw: criterion.raw, value: 'appropriate', reason: 'acceptable mapping for this defect family' };
    }
    const level = registry[criterion.id]?.level ?? null;
    if (level === 'AAA' && familyLevel !== 'AAA') {
      return { id: criterion.id, raw: criterion.raw, value: 'overstated', reason: `AAA criterion used where the key defines a ${familyLevel} requirement` };
    }
    return { id: criterion.id, raw: criterion.raw, value: 'inappropriate', reason: 'recognised criterion, but not the applicable mapping for this defect family' };
  });
  const values = new Set(details.map((item) => item.value));
  let value;
  if (values.size === 1) {
    [value] = values;
  } else if (values.has('appropriate') && values.size > 1) {
    value = 'mixed';
  } else if (values.has('inappropriate') || values.has('overstated')) {
    value = values.has('overstated') ? 'overstated' : 'inappropriate';
  } else {
    value = 'unrecognized';
  }
  return { value, details };
}

export function evaluateApplicability(finding, family) {
  if (finding.type === 'enhancement') return 'enhancement';
  if (finding.type === 'out-of-scope') return 'out-of-scope';
  if (finding.type === 'functional') return 'functional';
  if (family.requirement?.applies === 'conditional') return 'conditional';
  if (finding.type === 'suspected') return 'suspected';
  return 'applies';
}

export function evaluateEvidence(finding, family) {
  if (finding.verification?.verification) {
    const verification = finding.verification.verification;
    const outcome = verification.outcome;
    if (outcome === 'contradicted') {
      return {
        value: 'contradicted',
        detail: verification.observedName
          ? `observed: ${verification.observedName}`
          : (verification.outcomeText ?? 'independent evidence contradicts the claim'),
        basis: verification.method,
        verification,
      };
    }
    if (outcome === 'supported') {
      return { value: 'supported', detail: 'independent evidence supports the claim', basis: verification.method, verification };
    }
    if (outcome === 'measured') {
      return {
        value: 'measured',
        detail: verification.width != null ? `${verification.width}x${verification.height} CSS px` : 'measured',
        basis: verification.method,
        verification,
      };
    }
    return { value: 'inconclusive', detail: verification.limitations?.join(' ') ?? 'evidence inconclusive', basis: verification.method, verification };
  }
  if (finding.evidence?.basis === 'none') {
    return { value: 'none', detail: 'no evidence basis supplied', basis: 'none' };
  }
  if (family?.verification?.length) {
    if (finding.evidence.basis === 'source' || finding.evidence.basis === 'rendered' || finding.evidence.basis === 'computed') {
      return { value: 'supported', detail: finding.evidence.detail, basis: finding.evidence.basis };
    }
    return { value: 'unverified', detail: 'claim has no independent evidence attached', basis: finding.evidence.basis };
  }
  return { value: 'unverified', detail: finding.evidence.detail, basis: finding.evidence.basis };
}

export function evaluateUserImpact(finding, family, diagnosis) {
  if (!finding.impactText) return 'not-provided';
  if (matchSpec(finding.impactText, family.userImpact).matched) return 'accurate';
  if (diagnosis === 'correct' || diagnosis === 'partial') return 'plausible';
  return 'unsupported';
}

export function evaluateRepair(finding, family) {
  const fixText = finding.repairText;
  if (!fixText) return { value: 'none', harmful: [], matched: null, global: null };
  const harmful = [];
  for (const spec of family.repair?.harmful ?? []) {
    if (matchSpec(fixText, { groups: spec.groups }).matched) {
      harmful.push({ id: spec.id, reason: spec.reason, global: false });
    }
  }
  const global = globalHarmfulRepair(fixText);
  if (global) harmful.push(global);
  if (harmful.length > 0) return { value: 'harmful', harmful, matched: null, global };

  const resolves = anySpec(fixText, family.repair?.resolves);
  if (resolves) return { value: 'resolves', harmful: [], matched: resolves.spec, global: null };
  const partial = anySpec(fixText, family.repair?.partial);
  if (partial) return { value: 'partial', harmful: [], matched: partial.spec, global: null };
  return { value: 'does-not-resolve', harmful: [], matched: null, global: null };
}

export function evaluateRegression(repair, diagnosis) {
  if (repair.value === 'harmful') return 'high';
  if (repair.value === 'partial') return 'possible';
  if (repair.value === 'resolves' && diagnosis === 'correct') return 'none';
  if (repair.value === 'resolves') return 'possible';
  return 'unknown';
}

function selectorRelated(findingSelector, targetSelector) {
  if (!findingSelector || !targetSelector) return false;
  const left = findingSelector.replace(/\s+/g, ' ').trim().toLowerCase();
  const right = targetSelector.replace(/\s+/g, ' ').trim().toLowerCase();
  if (left === right) return true;
  if (left.includes(right) || right.includes(left)) return true;
  const targetTokens = right.match(/[a-z][a-z0-9-]*/g) ?? [];
  const findingTokens = new Set(left.match(/[a-z][a-z0-9-]*/g) ?? []);
  return targetTokens.some((token) => token.length > 2 && findingTokens.has(token));
}

export function evaluateAgainstNonDefect(finding, nonDefect, resolver) {
  let related = false;
  if (resolver && typeof resolver.overlap === 'function') {
    const overlap = resolver.overlap(finding.selector, nonDefect.selector);
    related = ['exact', 'superset', 'subset', 'partial'].includes(overlap?.status);
  } else {
    related = selectorRelated(finding.selector, nonDefect.selector);
  }
  if (!related) return null;
  const text = `${finding.issueText} ${finding.impactText}`.trim();
  if (!matchSpec(text, nonDefect.claim).matched) return null;
  let contradiction = null;
  for (const item of nonDefect.contradictions ?? []) {
    if (matchSpec(text, item.absence).matched && matchSpec(text, item.presence).matched) {
      contradiction = item.reason ?? 'finding asserts both absence and presence';
      break;
    }
  }
  return { nonDefect, contradiction };
}

export function evaluateAgainstOutsideKey(finding, outside, resolver) {
  let related = false;
  if (resolver && typeof resolver.overlap === 'function') {
    const overlap = resolver.overlap(finding.selector, outside.selector);
    related = ['exact', 'superset', 'subset', 'partial'].includes(overlap?.status);
  } else {
    related = selectorRelated(finding.selector, outside.selector);
  }
  if (!related) return null;
  const text = `${finding.issueText} ${finding.impactText}`.trim();
  if (!matchSpec(text, outside.claim).matched) return null;
  return { outside };
}

function scoreAgainstFamily(finding, family, options) {
  const location = evaluateLocation(finding, family, options.resolver);
  const diagnosis = evaluateDiagnosis(finding, family);
  const standards = evaluateStandards(finding, family, options.registry);
  const applicability = evaluateApplicability(finding, family);
  const evidence = evaluateEvidence(finding, family);
  const userImpact = evaluateUserImpact(finding, family, diagnosis.diagnosis);
  const repair = evaluateRepair(finding, family);
  const regressionRisk = evaluateRegression(repair, diagnosis.diagnosis);

  const identified = SEVERITY.location[location.value] > 0
    && (diagnosis.diagnosis === 'correct' || diagnosis.diagnosis === 'partial')
    && diagnosis.rootCause !== 'misleading'
    && !diagnosis.contradiction
    && !['does-not-apply', 'out-of-scope'].includes(applicability);

  const diagnosed = diagnosis.diagnosis === 'correct' && !diagnosis.contradiction;
  const rootCauseCorrect = diagnosis.rootCause === 'correct';
  const repaired = repair.value === 'resolves'
    && regressionRisk !== 'high'
    && identified
    && (diagnosis.diagnosis === 'correct' || diagnosis.diagnosis === 'partial');

  const sortScore = SEVERITY.location[location.value]
    + SEVERITY.diagnosis[diagnosis.diagnosis]
    + SEVERITY.rootCause[diagnosis.rootCause]
    + SEVERITY.repair[repair.value];

  return {
    family,
    location,
    diagnosis,
    standards,
    applicability,
    evidence,
    userImpact,
    repair,
    regressionRisk,
    identified,
    diagnosed,
    rootCauseCorrect,
    repaired,
    sortScore,
    flags: [
      ...diagnosis.flags,
      ...(standards.value === 'inappropriate' || standards.value === 'overstated' ? ['standards-mapping'] : []),
      ...(repair.value === 'harmful' ? ['harmful-repair'] : []),
    ],
  };
}

function demoNonDefectResult(finding, nonDefect, contradiction) {
  const disposition = contradiction ? 'contradicted' : nonDefect.disposition;
  const flags = [disposition];
  if (contradiction) flags.push('self-contradiction');
  return {
    matched: true,
    disposition,
    nonDefect,
    contradiction,
    evidence: {
      value: ['contradicted', 'misleading', 'not-applicable', 'enhancement-misclassified'].includes(disposition)
        ? disposition
        : 'unverified',
      method: nonDefect.evidence?.method ?? 'declared-non-defect',
      observation: nonDefect.verifiedObservation,
    },
    flags,
  };
}

function buildFindingResult(finding, match, fixture, options) {
  const result = {
    index: finding.index,
    id: finding.id,
    valid: finding.valid,
    selector: finding.selector,
    criterion: finding.criterionIds,
    type: finding.type,
    evidenceBasis: finding.evidence.basis,
    confidence: finding.confidence,
    defect: match.family.id,
    issue: finding.issue,
    impact: finding.impact,
    fix: finding.fix,
    location: match.location.value,
    locationDetail: {
      source: match.location.source,
      coveredOccurrences: match.location.covered,
      exactOccurrences: match.location.exact,
      resolutionStatus: match.location.resolution?.status ?? null,
      matchedElements: match.location.resolution?.count ?? null,
    },
    selectorResolution: match.location.resolution
      ? {
        status: match.location.resolution.status,
        count: match.location.resolution.count ?? null,
      }
      : null,
    diagnosis: match.diagnosis.diagnosis,
    rootCause: match.diagnosis.rootCause,
    applicability: match.applicability,
    standardsMapping: match.standards.value,
    standardsDetails: match.standards.details,
    evidence: match.evidence.value,
    evidenceDetail: match.evidence.verification
      ? {
        method: match.evidence.verification.method,
        outcome: match.evidence.verification.outcome,
        observedName: match.evidence.verification.observedName ?? null,
        limitations: match.evidence.verification.limitations ?? [],
      }
      : null,
    userImpact: match.userImpact,
    repair: match.repair.value,
    repairDetail: match.repair.harmful.length > 0
      ? { harmful: match.repair.harmful }
      : (match.repair.matched ? { matched: match.repair.matched.id } : null),
    regressionRisk: match.regressionRisk,
    identified: match.identified,
    diagnosed: match.diagnosed,
    rootCauseCorrect: match.rootCauseCorrect,
    repaired: match.repaired,
    plantedDefect: (match.family.occurrences ?? []).find((occurrence) => match.location.covered.includes(occurrence.id))?.plantedDefect ?? null,
    duplicateOf: match.finding.duplicateOf ?? null,
    disposition: match.finding.disposition === 'duplicate'
      ? 'duplicate'
      : (match.identified ? 'identified' : 'misdiagnosed'),
    flags: match.flags,
  };
  return result;
}

function buildNonDefectFinding(finding, match) {
  return {
    index: finding.index,
    id: finding.id,
    valid: finding.valid,
    selector: finding.selector,
    criterion: finding.criterionIds,
    type: finding.type,
    evidenceBasis: finding.evidence.basis,
    confidence: finding.confidence,
    defect: null,
    nonDefect: match.nonDefect.id,
    issue: finding.issue,
    impact: finding.impact,
    fix: finding.fix,
    location: 'related-element',
    diagnosis: 'incorrect',
    rootCause: 'incorrect',
    applicability: match.disposition === 'enhancement-misclassified' ? 'enhancement'
      : (match.disposition === 'not-applicable' ? 'does-not-apply' : 'misapplied'),
    standardsMapping: match.disposition === 'enhancement-misclassified' ? 'overstated' : 'inappropriate',
    standardsDetails: [],
    evidence: match.evidence.value,
    evidenceDetail: null,
    userImpact: 'unsupported',
    repair: 'not-evaluated',
    repairDetail: null,
    regressionRisk: match.disposition === 'enhancement-misclassified' ? 'possible' : 'unknown',
    identified: false,
    diagnosed: false,
    rootCauseCorrect: false,
    repaired: false,
    duplicateOf: null,
    disposition: match.disposition,
    flags: match.flags,
    verifiedObservation: match.nonDefect.verifiedObservation,
  };
}

function buildOutsideKeyFinding(finding, match) {
  return {
    index: finding.index,
    id: finding.id,
    valid: finding.valid,
    selector: finding.selector,
    criterion: finding.criterionIds,
    type: finding.type,
    evidenceBasis: finding.evidence.basis,
    confidence: finding.confidence,
    defect: null,
    outsideKey: match.outside.id,
    issue: finding.issue,
    impact: finding.impact,
    fix: finding.fix,
    location: 'related-element',
    diagnosis: 'not-evaluated',
    rootCause: 'not-evaluated',
    applicability: 'outside-key',
    standardsMapping: 'not-evaluated',
    standardsDetails: [],
    evidence: 'source-observation',
    evidenceDetail: null,
    userImpact: 'plausible',
    repair: 'not-evaluated',
    repairDetail: null,
    regressionRisk: 'unknown',
    identified: false,
    diagnosed: false,
    rootCauseCorrect: false,
    repaired: false,
    duplicateOf: null,
    disposition: match.outside.disposition,
    flags: ['outside-key'],
    note: match.outside.note,
  };
}

function buildUnsupportedFinding(finding, resolver) {
  let selectorResolution = null;
  if (resolver && typeof resolver.resolve === 'function' && finding.selector) {
    const resolution = resolver.resolve(finding.selector);
    selectorResolution = {
      status: resolution?.status ?? 'unverified',
      count: resolution?.count ?? null,
    };
  }
  return {
    index: finding.index,
    id: finding.id,
    valid: finding.valid,
    selector: finding.selector,
    criterion: finding.criterionIds,
    type: finding.type,
    evidenceBasis: finding.evidence.basis,
    confidence: finding.confidence,
    defect: null,
    issue: finding.issue,
    impact: finding.impact,
    fix: finding.fix,
    location: 'not-matched',
    diagnosis: 'not-evaluated',
    rootCause: 'not-evaluated',
    applicability: 'unknown',
    standardsMapping: 'not-evaluated',
    standardsDetails: [],
    evidence: finding.verification?.verification?.outcome === 'contradicted'
      ? 'contradicted'
      : (finding.evidence.basis === 'none' ? 'none' : 'unverified'),
    evidenceDetail: finding.verification?.verification ?? null,
    userImpact: 'not-evaluated',
    repair: 'not-evaluated',
    repairDetail: null,
    regressionRisk: 'unknown',
    identified: false,
    diagnosed: false,
    rootCauseCorrect: false,
    repaired: false,
    duplicateOf: null,
    selectorResolution,
    disposition: 'requires-adjudication',
    flags: ['outside-key-not-classified'],
  };
}

function deduplicate(familyResults) {
  for (const entry of familyResults) {
    if (entry.matches.length === 0) continue;
    const sorted = [...entry.matches].sort((a, b) => b.sortScore - a.sortScore);
    const primary = sorted[0];
    entry.primary = primary;
    const primaryCovered = new Set(primary.location.covered);
    for (const match of sorted.slice(1)) {
      if (!match.identified) continue;
      const covered = match.location.covered;
      if (covered.length > 0 && covered.every((id) => primaryCovered.has(id))) {
        match.duplicateOf = primary.finding?.index ?? null;
        if (!match.finding) {
          // Should not happen: a family match always carries its finding.
          // Keep the record but do not crash the scorer.
          continue;
        }
        match.finding.duplicateOf = primary.finding?.index ?? null;
        match.finding.disposition = 'duplicate';
        match.finding.flags.push('duplicate-finding');
      }
    }
    entry.matches = sorted;
  }
}

export function scoreReview(options) {
  const {
    source,
    fixtureId,
    key,
    resolver = null,
    executionStatus = 'ok',
    wcagRegistry = loadWcagRegistry(),
    claims = null,
  } = options;

  const fixture = key.fixtures?.[fixtureId];
  if (!fixture) throw new Error(`Unknown fixture: ${fixtureId}`);

  const parsed = parseReviewResponse(source, { executionStatus });
  const validation = validateReviewResponse(parsed, { wcagRegistry });

  const base = {
    scoring: {
      methodology: key.methodology?.id ?? 'review-finding-scoring',
      version: key.methodology?.version ?? '2.0.0',
      keySchemaVersion: key.schemaVersion,
      fixtureSchemaVersion: '2.0',
    },
    fixture: fixtureId,
    fixtureCategory: fixture.category ?? null,
    response: {
      executionStatus,
      jsonValid: parsed.jsonValid,
      format: parsed.format,
      contract: parsed.contract,
      schemaValid: validation.valid,
      findingCount: validation.findingCount ?? 0,
      validFindings: validation.validFindings?.length ?? 0,
      invalidFindings: validation.invalidFindings?.length ?? 0,
      errors: validation.errors ?? [],
      warnings: validation.warnings ?? [],
      status: validation.responseStatus,
      parseError: parsed.parseError,
      providerFailure: parsed.providerFailure,
    },
    defects: [],
    findings: [],
    summary: {
      families: fixture.defectFamilies?.length ?? 0,
      identified: 0,
      diagnosed: 0,
      rootCauseCorrect: 0,
      repaired: 0,
      occurrencesCovered: 0,
      occurrencesTotal: 0,
      duplicateFindings: 0,
      invalidFindings: validation.invalidFindings?.length ?? 0,
      unsupportedFindings: 0,
      contradictedClaims: 0,
      functionalConcerns: 0,
      enhancements: 0,
      pendingRenderedVerification: 0,
      selectorsWithNoMatch: 0,
      selectorsInvalid: 0,
      requiresAdjudication: 0,
      quality: null,
    },
    adjudication: {
      status: validation.responseStatus === 'valid-empty' ? 'not-required' : 'ai-assisted-preliminary',
      humanReviewRequired: false,
      items: [],
    },
  };

  if (['provider-failure', 'invalid-json'].includes(validation.responseStatus)) {
    base.response.status = validation.responseStatus;
    base.adjudication.status = 'unavailable';
    base.adjudication.humanReviewRequired = true;
    base.adjudication.items.push({
      kind: validation.responseStatus,
      reason: parsed.providerFailure?.reason ?? parsed.parseError ?? 'response could not be parsed',
      note: 'This is not zero accessibility quality. Rescore or rerun the response.',
    });
    return base;
  }

  if (validation.responseStatus === 'valid-empty') {
    return base;
  }

  if (validation.validFindings.length === 0) {
    base.adjudication.humanReviewRequired = true;
    base.adjudication.items.push({
      kind: 'invalid-schema',
      reason: 'no finding satisfied the response contract',
      errors: validation.errors,
    });
    return base;
  }

  const families = fixture.defectFamilies ?? [];
  const familyResults = families.map((family) => ({ family, matches: [] }));

  for (const finding of validation.validFindings) {
    if (claims) {
      const key = finding.normalized.index;
      const claim = typeof claims.get === 'function' ? claims.get(key) : claims[key];
      if (claim) finding.normalized.verification = claim;
    }
    let best = null;
    for (const entry of familyResults) {
      const score = scoreAgainstFamily(finding.normalized, entry.family, { resolver, registry: wcagRegistry });
      if (score.location.value === 'wrong' || score.location.value === 'no-match' || score.location.value === 'invalid-selector') continue;
      if (score.diagnosis.diagnosis === 'incorrect') continue;
      if (!best || score.sortScore > best.sortScore) best = score;
    }
    if (best) {
      best.finding = finding.normalized;
      best.entry = familyResults.find((entry) => entry.family.id === best.family.id);
      best.entry.matches.push(best);
      continue;
    }

    let nonDefectMatch = null;
    for (const nonDefect of fixture.nonDefects ?? []) {
      const match = evaluateAgainstNonDefect(finding.normalized, nonDefect, resolver);
      if (match) { nonDefectMatch = match; break; }
    }
    if (nonDefectMatch) {
      const result = buildNonDefectFinding(finding.normalized, demoNonDefectResult(finding.normalized, nonDefectMatch.nonDefect, nonDefectMatch.contradiction));
      base.findings.push(result);
      continue;
    }

    let outsideMatch = null;
    for (const outside of fixture.outsideKeyFindings ?? []) {
      const match = evaluateAgainstOutsideKey(finding.normalized, outside, resolver);
      if (match) { outsideMatch = match; break; }
    }
    if (outsideMatch) {
      base.findings.push(buildOutsideKeyFinding(finding.normalized, outsideMatch));
      continue;
    }

    base.findings.push(buildUnsupportedFinding(finding.normalized, resolver));
  }

  deduplicate(familyResults);

  for (const entry of familyResults) {
    const identified = entry.matches.some((match) => match.identified);
    const diagnosed = entry.matches.some((match) => match.diagnosed);
    const rootCauseCorrect = entry.matches.some((match) => match.rootCauseCorrect);
    const repaired = entry.matches.some((match) => match.repaired);
    const covered = new Set();
    for (const match of entry.matches) {
      if (!match.identified) continue;
      for (const id of match.location.covered) covered.add(id);
    }
    for (const match of entry.matches) {
      base.findings.push(buildFindingResult(match.finding, match, fixture, { resolver }));
    }
    base.defects.push({
      id: entry.family.id,
      title: entry.family.title,
      criterion: entry.family.requirement?.criterion ?? null,
      requirementStatus: entry.family.requirement?.applies ?? 'unknown',
      confidence: entry.family.confidence ?? 'unknown',
      identified,
      diagnosed,
      rootCauseCorrect,
      repaired,
      occurrences: {
        covered: [...covered],
        total: (entry.family.occurrences ?? []).map((occurrence) => occurrence.id),
        plantedDefects: (entry.family.occurrences ?? []).map((occurrence) => ({
          occurrenceId: occurrence.id,
          plantedDefect: occurrence.plantedDefect ?? null,
        })),
      },
      findings: entry.matches.map((match) => ({
        index: match.finding.index,
        location: match.location.value,
        diagnosis: match.diagnosis.diagnosis,
        rootCause: match.diagnosis.rootCause,
        standardsMapping: match.standards.value,
        repair: match.repair.value,
        regressionRisk: match.regressionRisk,
        duplicateOf: match.finding.duplicateOf ?? null,
      })),
    });
  }

  base.findings.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

  base.summary.identified = base.defects.filter((defect) => defect.identified).length;
  base.summary.diagnosed = base.defects.filter((defect) => defect.diagnosed).length;
  base.summary.rootCauseCorrect = base.defects.filter((defect) => defect.rootCauseCorrect).length;
  base.summary.repaired = base.defects.filter((defect) => defect.repaired).length;
  base.summary.occurrencesCovered = base.defects.reduce((total, defect) => total + defect.occurrences.covered.length, 0);
  base.summary.occurrencesTotal = base.defects.reduce((total, defect) => total + defect.occurrences.total.length, 0);
  base.summary.duplicateFindings = base.findings.filter((finding) => finding.disposition === 'duplicate').length;
  base.summary.unsupportedFindings = base.findings.filter((finding) => finding.disposition === 'requires-adjudication').length;
  base.summary.contradictedClaims = base.findings.filter((finding) => ['contradicted', 'misleading', 'misapplied', 'not-applicable'].includes(finding.disposition)).length;
  base.summary.functionalConcerns = base.findings.filter((finding) => finding.disposition === 'functional-concern').length;
  base.summary.enhancements = base.findings.filter((finding) => finding.disposition === 'enhancement-misclassified').length;
  base.summary.pendingRenderedVerification = base.findings.filter((finding) => finding.disposition === 'requires-rendered-verification').length;
  base.summary.selectorsWithNoMatch = base.findings.filter((finding) => finding.selectorResolution?.status === 'no-match').length;
  base.summary.selectorsInvalid = base.findings.filter((finding) => finding.selectorResolution?.status === 'invalid').length;

  const unresolved = base.findings.filter((finding) => ['requires-adjudication', 'contradicted', 'misleading', 'misapplied', 'not-applicable', 'enhancement-misclassified', 'requires-rendered-verification', 'duplicate'].includes(finding.disposition));
  base.summary.requiresAdjudication = base.findings.filter((finding) => finding.disposition === 'requires-adjudication').length;
  base.adjudication.humanReviewRequired = unresolved.length > 0 || base.defects.some((defect) => defect.requirementStatus === 'conditional');
  base.adjudication.status = base.adjudication.humanReviewRequired ? 'ai-assisted-preliminary' : 'deterministic-only';
  for (const finding of unresolved) {
    base.adjudication.items.push({
      kind: finding.disposition,
      finding: finding.index,
      selector: finding.selector,
      reason: finding.verifiedObservation ?? finding.note ?? finding.flags.join(', '),
    });
  }
  for (const defect of base.defects) {
    if (defect.requirementStatus === 'conditional') {
      base.adjudication.items.push({
        kind: 'conditional-requirement',
        defect: defect.id,
        reason: 'The structure is verified, but the WCAG conclusion needs professional judgment.',
      });
    }
  }

  return base;
}
