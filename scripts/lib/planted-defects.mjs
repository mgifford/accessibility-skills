// Planted-defect fingerprints and engine-match evaluation.
//
// This does not define a new fingerprint format. It uses the stable
// a11y/pattern/v1 and a11y/occurrence/v1 profiles published by ACCESSIBILITY.md
// and keeps the upstream issue manifest as the source of truth.

const HEX64 = /^[0-9a-f]{64}$/;

export function normalizeRoute(value) {
  return String(value ?? '')
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/+|\/+$/g, '');
}

export function routeFromUrl(value, basePath = 'record-a-goose-sighting') {
  const text = String(value ?? '');
  let pathname = text;
  try {
    pathname = new URL(text).pathname;
  } catch {
    pathname = text;
  }
  const normalizedBase = normalizeRoute(basePath);
  let route = normalizeRoute(pathname);
  if (normalizedBase && (route === normalizedBase || route.startsWith(`${normalizedBase}/`))) {
    route = route.slice(normalizedBase.length).replace(/^\/+/, '');
  }
  return route;
}

export function normalizeEngine(value) {
  const name = String(value ?? '').toLowerCase();
  if (name === 'axe' || name === 'axe-core' || name.includes('axe-core')) return 'axe-core';
  if (name === 'alfa' || name.includes('alfa')) return 'alfa';
  if (name === 'ibm' || name.includes('equal access') || name.includes('equal-access')) return 'ibm-equal-access';
  if (name === 'accesslint' || name.includes('accesslint')) return 'accesslint';
  return name || 'unknown';
}

export function parseEngineSignals(issue) {
  const signals = [];
  const tools = issue?.detection?.automated?.tools ?? [];
  for (const tool of tools) {
    const match = String(tool).match(/^axe(?:-core)?:\s*(.+)$/i);
    if (match) {
      signals.push({
        issueId: issue.id,
        engine: 'axe-core',
        ruleId: match[1].trim(),
        expected: issue?.detection?.automated?.detected === true,
        source: 'upstream-detection-tools',
      });
    }
  }
  return signals;
}

export function normalizeObservations(input) {
  const observations = Array.isArray(input) ? input : (input?.observations ?? []);
  return observations.map((observation) => ({
    observationId: observation.observationId ?? observation.id ?? null,
    engine: normalizeEngine(observation.engine?.name ?? observation.engine),
    engineLabel: observation.engine?.label ?? null,
    ruleId: observation.engine?.ruleId ?? observation.ruleId ?? null,
    outcome: observation.outcome ?? observation.status ?? 'untested',
    url: observation.url ?? observation.pageUrl ?? null,
    message: observation.message ?? null,
    actRuleIds: observation.actRuleIds ?? [],
    wcagSc: observation.wcagSc ?? [],
  }));
}

function defaultOccurrences(issue) {
  return [{
    id: 'default',
    locatorValue: `${issue.page}:${issue.id}`,
  }];
}

export function buildFingerprintManifest(issuesDocument, options = {}) {
  const computeDigest = options.computeDigest;
  if (typeof computeDigest !== 'function') {
    throw new Error('computeDigest is required');
  }
  const scopeId = options.scopeId ?? issuesDocument?.source?.repository;
  if (!scopeId) throw new Error('scopeId is required');
  const overrides = options.overrides ?? {};
  const occurrenceOverrides = overrides.occurrences ?? {};
  const issues = issuesDocument?.issues ?? [];
  if (!Array.isArray(issues) || issues.length === 0) {
    throw new Error('issuesDocument.issues must be a non-empty array');
  }

  const patterns = new Set();
  const occurrences = new Set();
  const entries = issues.map((issue) => {
    if (!issue.id || !issue.page || !issue.route) {
      throw new Error(`issue is missing id, page or route: ${JSON.stringify(issue.id ?? issue)}`);
    }
    const occurrenceInputs = occurrenceOverrides[issue.id] ?? defaultOccurrences(issue);
    const issueOccurrences = occurrenceInputs.map((occurrence) => {
      const occurrenceId = occurrence.id ?? 'default';
      const locatorValue = occurrence.locatorValue ?? `${issue.page}:${issue.id}:${occurrenceId}`;
      const patternInput = {
        target: { scope_type: 'repository', scope_id: scopeId },
        rule: { namespace: 'project', id: `goose/${issue.id}` },
        locator: {
          type: 'component',
          normalization_profile: 'a11y/component-state/v1',
          value: locatorValue,
        },
        state_key: null,
      };
      const patternValue = computeDigest('a11y/pattern/v1', patternInput);
      const occurrenceInput = {
        pattern_fingerprint: {
          profile: 'a11y/pattern/v1',
          algorithm: 'sha-256',
          value: patternValue,
        },
        location: {
          scope: 'route-pattern',
          normalization_profile: 'a11y/route/v1',
          key: `/${normalizeRoute(issue.route)}`,
        },
        test_profile: null,
      };
      const occurrenceValue = computeDigest('a11y/occurrence/v1', occurrenceInput);

      if (!HEX64.test(patternValue) || !HEX64.test(occurrenceValue)) {
        throw new Error(`fingerprint implementation returned a non-64-hex value for ${issue.id}/${occurrenceId}`);
      }
      if (patterns.has(patternValue)) throw new Error(`duplicate pattern fingerprint for ${issue.id}/${occurrenceId}`);
      if (occurrences.has(occurrenceValue)) throw new Error(`duplicate occurrence fingerprint for ${issue.id}/${occurrenceId}`);
      patterns.add(patternValue);
      occurrences.add(occurrenceValue);

      return {
        id: occurrenceId,
        selector: occurrence.selector ?? null,
        locator: patternInput.locator,
        patternFingerprint: {
          profile: 'a11y/pattern/v1',
          algorithm: 'sha-256',
          value: patternValue,
        },
        occurrenceFingerprint: {
          profile: 'a11y/occurrence/v1',
          algorithm: 'sha-256',
          value: occurrenceValue,
          locationKey: occurrenceInput.location.key,
        },
      };
    });

    return {
      id: issue.id,
      route: `/${normalizeRoute(issue.route)}`,
      occurrences: issueOccurrences,
    };
  });

  return {
    schemaVersion: 'planted-defect-fingerprints/1',
    source: {
      repository: issuesDocument.source?.repository ?? scopeId,
      documentedCommit: options.documentedCommit ?? issuesDocument.source?.commit ?? null,
      retrievedRevision: options.repositoryRevision ?? null,
      issuesFile: options.issuesFile ?? null,
      issuesSha256: options.issuesSha256 ?? null,
      canonicalProfileRepository: options.canonicalRepository ?? 'https://github.com/mgifford/ACCESSIBILITY.md',
      canonicalProfileRevision: options.canonicalRevision ?? null,
      profiles: ['a11y/pattern/v1', 'a11y/occurrence/v1'],
      generatedBy: 'scripts/fingerprint-planted-defects.mjs',
    },
    issueCount: entries.length,
    occurrenceCount: entries.reduce((total, entry) => total + entry.occurrences.length, 0),
    issues: entries,
  };
}

export function evaluatePlantedDefects({
  issuesDocument,
  fingerprints,
  observations,
  extraSignals = [],
  basePath = 'record-a-goose-sighting',
}) {
  const issues = issuesDocument?.issues ?? [];
  const fingerprintById = new Map((fingerprints?.issues ?? []).map((entry) => [entry.id, entry]));
  const signals = [];
  for (const issue of issues) {
    for (const signal of parseEngineSignals(issue)) signals.push(signal);
  }
  for (const signal of extraSignals) {
    if (!signal?.issueId || !signal?.engine || !signal?.ruleId) continue;
    signals.push({
      issueId: signal.issueId,
      engine: normalizeEngine(signal.engine),
      ruleId: signal.ruleId,
      expected: signal.expected ?? false,
      source: signal.source ?? 'local-signal',
    });
  }

  const normalized = normalizeObservations(observations);
  const matches = [];
  const unplanned = [];
  const ambiguous = [];

  for (const observation of normalized) {
    if (!['failed', 'cantTell'].includes(observation.outcome)) continue;
    const route = routeFromUrl(observation.url, basePath);
    const candidates = signals.filter((signal) => {
      const issue = issues.find((entry) => entry.id === signal.issueId);
      if (!issue || normalizeRoute(issue.route) !== route) return false;
      return signal.engine === observation.engine && signal.ruleId === observation.ruleId;
    });
    if (candidates.length === 0) {
      if (observation.outcome === 'failed') unplanned.push({ ...observation, route });
      continue;
    }
    if (candidates.length > 1) {
      ambiguous.push({ ...observation, route, candidates });
      continue;
    }
    matches.push({ observation, signal: candidates[0], issueId: candidates[0].issueId, route });
  }

  const issueResults = issues.map((issue) => {
    const signalList = signals.filter((signal) => signal.issueId === issue.id);
    const matched = matches.filter((match) => match.issueId === issue.id);
    const matchedFailed = matched.filter((match) => match.observation.outcome === 'failed');
    const matchedCantTell = matched.filter((match) => match.observation.outcome === 'cantTell');
    const automatable = issue?.detection?.automated?.detected === true;
    let status;
    if (automatable) {
      if (matchedFailed.length > 0) status = 'caught';
      else if (signalList.length === 0) status = 'signal-missing';
      else if (matchedCantTell.length > 0) status = 'needs-review';
      else status = 'missed';
    } else {
      status = matchedFailed.length > 0 ? 'unexpected-detection' : 'not-automatable';
    }
    const fingerprint = fingerprintById.get(issue.id) ?? null;
    return {
      id: issue.id,
      title: issue.title ?? null,
      page: issue.page ?? null,
      route: issue.route ? `/${normalizeRoute(issue.route)}` : null,
      automatable,
      status,
      signals: signalList,
      matchedObservations: matched.map((match) => match.observation.observationId),
      occurrences: fingerprint?.occurrences ?? [],
    };
  });

  const counts = {
    planted: issueResults.length,
    automatable: issueResults.filter((issue) => issue.automatable).length,
    caught: issueResults.filter((issue) => issue.status === 'caught').length,
    missed: issueResults.filter((issue) => issue.status === 'missed').length,
    notAutomatable: issueResults.filter((issue) => issue.status === 'not-automatable').length,
    signalMissing: issueResults.filter((issue) => issue.status === 'signal-missing').length,
    unexpectedDetections: issueResults.filter((issue) => issue.status === 'unexpected-detection').length,
    needsReview: issueResults.filter((issue) => issue.status === 'needs-review').length,
    unplanned: unplanned.length,
    ambiguous: ambiguous.length,
    observations: normalized.length,
  };

  return {
    schemaVersion: 'planted-defect-evaluation/1',
    source: {
      issuesRepository: issuesDocument?.source?.repository ?? null,
      documentedCommit: issuesDocument?.source?.commit ?? null,
      fingerprintIssueCount: fingerprintById.size,
      fingerprintProfile: fingerprints?.source?.profiles ?? null,
    },
    counts,
    issues: issueResults,
    unplanned,
    ambiguous,
    matched: matches.map((match) => ({
      issueId: match.issueId,
      observationId: match.observation.observationId,
      engine: match.observation.engine,
      ruleId: match.observation.ruleId,
      outcome: match.observation.outcome,
      route: match.route,
    })),
    note: 'Unplanned findings are not false positives. They are engine findings outside the planted set and require separate review.',
  };
}

export function plantedReportMarkdown(result) {
  const lines = [
    '# Planted-defect evaluation',
    '',
    `Planted: ${result.counts.planted} · automatable: ${result.counts.automatable} · caught: ${result.counts.caught} · missed: ${result.counts.missed} · not automatable: ${result.counts.notAutomatable} · signal missing: ${result.counts.signalMissing} · unexpected: ${result.counts.unexpectedDetections} · unplanned: ${result.counts.unplanned}`,
    '',
    '## Planted fingerprints',
    '',
    '| Issue | Occurrence | Pattern fingerprint | Occurrence fingerprint |',
    '|---|---|---|---|',
    ...result.issues.flatMap((issue) => (
      issue.occurrences.length > 0
        ? issue.occurrences.map((occurrence) => `| ${issue.id} | ${occurrence.id} | \`${occurrence.patternFingerprint.value}\` | \`${occurrence.occurrenceFingerprint.value}\` |`)
        : [`| ${issue.id} | — | not available | not available |`]
    )),
    '',
    'The full 64-character values are authoritative. Do not shorten them in data files.',
    '',
    '## Issue status',
    '',
    '| Status | Issue | Route | Automatable | Signals | Matched observations |',
    '|---|---|---|---:|---|---|',
    ...result.issues.map((issue) => `| ${issue.status} | ${issue.id} | ${issue.route ?? ''} | ${issue.automatable ? 'yes' : 'no'} | ${issue.signals.map((signal) => `${signal.engine}:${signal.ruleId}`).join(', ') || '—'} | ${issue.matchedObservations.join(', ') || '—'} |`),
    '',
    '## Unplanned engine findings',
    '',
    result.unplanned.length === 0
      ? '_None._'
      : result.unplanned.map((observation) => `- ${observation.engine}:${observation.ruleId} on ${observation.route} — ${observation.message ?? 'no message'} (${observation.observationId ?? 'no id'})`).join('\n'),
    '',
    'Unplanned findings are highlighted for review. They are not automatically false positives; they may be real barriers, scanner noise, or issues outside the planted key.',
    '',
    '## Ambiguous matches',
    '',
    result.ambiguous.length === 0
      ? '_None._'
      : result.ambiguous.map((observation) => `- ${observation.engine}:${observation.ruleId} on ${observation.route} matched ${observation.candidates.length} signals`).join('\n'),
    '',
    '## Limits',
    '',
    '- Only failed and cantTell observations are evaluated; passed and inapplicable observations are ignored.',
    '- Signals are derived from the upstream `detection.automated.tools` field and optional local signals. A manual issue without a signal is not a miss.',
    '- The presence of a planted defect is not a WCAG conformance claim.',
    '- Fingerprints identify planted occurrences, not engine findings or human findings.',
    '',
  ];
  return `${lines.join('\n')}\n`;
}
