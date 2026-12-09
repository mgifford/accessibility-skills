#!/usr/bin/env node
// Reassess saved review responses with the current scoring methodology.
//
// The original transcripts and the original scores/ directory are never
// modified. Output goes to a versioned reassessment directory with generated
// per-response records, claim-verification records, and a summary.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadWcagRegistry,
  parseReviewResponse,
  validateReviewResponse,
} from './lib/review-response.mjs';
import { scoreReview } from './lib/review-scoring.mjs';
import { createFixtureEvidence, verifyClaim } from './lib/review-evidence.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const has = (name) => args.includes(name);

if (has('--help') || has('-h')) {
  console.log(`Usage: node scripts/reassess-review.mjs [options]

Options:
  --results DIR     Response directory (default: evals/review/results/cloudflare-2026-12-09)
  --out DIR         Output directory (default: <results>/reassessments/2026-12-09-v2)
  --version NAME    Methodology/version label (default: 2026-12-09-v2)
  --no-render       Skip Chromium; selector existence and claim verification stay unverified
  --help            Show this help

The script makes no model calls. It reads the original responses and scores and
writes a new versioned record. The original scores/ directory is not touched.`);
  process.exit(0);
}

const resultsDir = path.resolve(repoRoot, arg('--results', 'evals/review/results/cloudflare-2026-12-09'));
const version = arg('--version', '2026-12-09-v2');
const outDir = path.resolve(repoRoot, arg('--out', path.join(resultsDir, 'reassessments', version)));
const render = !has('--no-render');
const keyPath = path.join(repoRoot, 'evals/review/key.json');
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
const keyHash = createHash('sha256').update(readFileSync(keyPath)).digest('hex');
const wcagRegistry = loadWcagRegistry(path.join(repoRoot, 'evals/review', key.wcagRegistry ?? 'wcag22-criteria.json'));

const responseFiles = readdirSync(resultsDir)
  .filter((name) => /^(clean|defective)-.+\.md$/.test(name))
  .sort();

function classify(name) {
  const match = name.match(/^(clean|defective)-(control|ours|zivtech)-(\d+)\.md$/);
  if (!match) return { fixture: name.startsWith('defective') ? 'check-answers-defective' : 'check-answers-clean', condition: 'unknown', sample: null };
  return {
    fixture: match[1] === 'defective' ? 'check-answers-defective' : 'check-answers-clean',
    condition: match[2] === 'zivtech' ? 'zivtech-single-shot' : match[2],
    sample: Number(match[3]),
  };
}

function originalScore(name) {
  const scorePath = path.join(resultsDir, 'scores', `${name.replace(/\.md$/, '')}.json`);
  try {
    return JSON.parse(readFileSync(scorePath, 'utf8'));
  } catch {
    return null;
  }
}

function fixturePath(fixtureId) {
  return path.join(repoRoot, 'evals/review', key.fixtures[fixtureId].file);
}

function selectorsFor(fixtureId, parsedResponses) {
  const fixture = key.fixtures[fixtureId];
  return [
    ...parsedResponses.flatMap((entry) => entry.validation.validFindings.map((finding) => finding.normalized.selector)),
    ...(fixture.defectFamilies ?? []).flatMap((family) => (family.occurrences ?? []).map((occurrence) => occurrence.selector)),
    ...(fixture.nonDefects ?? []).map((item) => item.selector),
    ...(fixture.outsideKeyFindings ?? []).map((item) => item.selector),
  ];
}

function mean(values) {
  const numbers = values.filter((value) => typeof value === 'number' && Number.isFinite(value));
  if (numbers.length === 0) return null;
  return numbers.reduce((total, value) => total + value, 0) / numbers.length;
}

function round(value, digits = 2) {
  return value == null ? null : Number(value.toFixed(digits));
}

mkdirSync(outDir, { recursive: true });

const entries = responseFiles.map((name) => {
  const meta = classify(name);
  const source = readFileSync(path.join(resultsDir, name), 'utf8');
  const parsed = parseReviewResponse(source);
  const validation = validateReviewResponse(parsed, { wcagRegistry });
  return { name, meta, source, parsed, validation };
});

const byFixture = new Map();
for (const entry of entries) {
  if (!byFixture.has(entry.meta.fixture)) byFixture.set(entry.meta.fixture, []);
  byFixture.get(entry.meta.fixture).push(entry);
}

const results = [];
const evidenceMode = render ? 'rendered-chromium' : 'static-key-patterns';

for (const [fixtureId, fixtureEntries] of byFixture) {
  let evidence = null;
  let resolver = null;
  if (render) {
    evidence = await createFixtureEvidence(fixturePath(fixtureId));
    resolver = await evidence.buildResolver(selectorsFor(fixtureId, fixtureEntries));
  }

  try {
    for (const entry of fixtureEntries) {
      const claims = new Map();
      const claimRecords = [];
      if (render) {
        for (const finding of entry.validation.validFindings) {
          const record = await verifyClaim(finding.normalized, evidence);
          claims.set(finding.normalized.index, record);
          claimRecords.push(record);
        }
      }

      const score = scoreReview({
        source: entry.source,
        fixtureId,
        key,
        wcagRegistry,
        claims,
        resolver,
      });
      score.evidenceMode = evidenceMode;

      const original = originalScore(entry.name);
      const record = {
        schemaVersion: '1.0',
        response: entry.name,
        fixture: fixtureId,
        condition: entry.meta.condition,
        sample: entry.meta.sample,
        evidenceMode,
        original: original
          ? {
            methodology: 'review-keyword-v1',
            jsonValid: original.jsonValid,
            findings: original.findings,
            detected: original.detected,
            recall: original.recall,
            detectedDefects: original.detectedDefects,
            unmatchedFindings: original.unmatchedFindings,
            source: `scores/${entry.name.replace(/\.md$/, '')}.json`,
          }
          : null,
        revised: score,
        claims: claimRecords,
      };
      results.push(record);

      const outputName = `${entry.name.replace(/\.md$/, '')}.json`;
      writeFileSync(path.join(outDir, outputName), `${JSON.stringify(record, null, 2)}\n`);
    }
  } finally {
    if (evidence) await evidence.close();
  }
}

const responseRecords = results.map((record) => ({
  response: record.response,
  fixture: record.fixture,
  condition: record.condition,
  sample: record.sample,
  original: record.original
    ? {
      detected: record.original.detected,
      recall: record.original.recall,
      findings: record.original.findings,
      jsonValid: record.original.jsonValid,
      detectedDefects: record.original.detectedDefects,
    }
    : null,
  revised: {
    status: record.revised.response.status,
    schemaValid: record.revised.response.schemaValid,
    findings: record.revised.response.findingCount,
    validFindings: record.revised.response.validFindings,
    invalidFindings: record.revised.response.invalidFindings,
    identified: record.revised.defects.filter((defect) => defect.identified).map((defect) => defect.id),
    diagnosed: record.revised.defects.filter((defect) => defect.diagnosed).map((defect) => defect.id),
    rootCauseCorrect: record.revised.defects.filter((defect) => defect.rootCauseCorrect).map((defect) => defect.id),
    repaired: record.revised.defects.filter((defect) => defect.repaired).map((defect) => defect.id),
    occurrences: record.revised.defects.map((defect) => ({ id: defect.id, covered: defect.occurrences.covered.length, total: defect.occurrences.total.length })),
    contradictedClaims: record.revised.summary.contradictedClaims,
    functionalConcerns: record.revised.summary.functionalConcerns,
    enhancements: record.revised.summary.enhancements,
    pendingRenderedVerification: record.revised.summary.pendingRenderedVerification,
    unsupportedFindings: record.revised.summary.unsupportedFindings,
    duplicateFindings: record.revised.summary.duplicateFindings,
    humanReviewRequired: record.revised.adjudication.humanReviewRequired,
  },
}));

const defective = responseRecords.filter((record) => record.fixture === 'check-answers-defective');
const clean = responseRecords.filter((record) => record.fixture === 'check-answers-clean');

const aggregates = {
  defective: {
    samples: defective.length,
    originalDetectedMean: round(mean(defective.map((record) => record.original?.detected))),
    identifiedMean: round(mean(defective.map((record) => record.revised.identified.length))),
    diagnosedMean: round(mean(defective.map((record) => record.revised.diagnosed.length))),
    repairedMean: round(mean(defective.map((record) => record.revised.repaired.length))),
    samplesIdentifyingBoth: defective.filter((record) => record.revised.identified.length === 2).length,
    samplesDiagnosingBoth: defective.filter((record) => record.revised.diagnosed.length === 2).length,
    samplesRepairingBoth: defective.filter((record) => record.revised.repaired.length === 2).length,
  },
  clean: {
    samples: clean.length,
    findings: clean.reduce((total, record) => total + record.revised.findings, 0),
    contradictedClaims: clean.reduce((total, record) => total + record.revised.contradictedClaims, 0),
    functionalConcerns: clean.reduce((total, record) => total + record.revised.functionalConcerns, 0),
    enhancements: clean.reduce((total, record) => total + record.revised.enhancements, 0),
    pendingRenderedVerification: clean.reduce((total, record) => total + (record.revised.pendingRenderedVerification ?? 0), 0),
    unsupportedFindings: clean.reduce((total, record) => total + record.revised.unsupportedFindings, 0),
    responsesStillRequiringAdjudication: clean.filter((record) => record.revised.humanReviewRequired).length,
  },
};

const byCondition = [...new Set(defective.map((record) => record.condition))].map((condition) => {
  const records = defective.filter((record) => record.condition === condition);
  return {
    condition,
    samples: records.length,
    originalDetectedMean: round(mean(records.map((record) => record.original?.detected))),
    identifiedMean: round(mean(records.map((record) => record.revised.identified.length))),
    diagnosedMean: round(mean(records.map((record) => record.revised.diagnosed.length))),
    repairedMean: round(mean(records.map((record) => record.revised.repaired.length))),
    headingIdentified: records.filter((record) => record.revised.identified.includes('heading-order')).length,
    hiddenIdentified: records.filter((record) => record.revised.identified.includes('hidden-change-text')).length,
    headingDiagnosed: records.filter((record) => record.revised.diagnosed.includes('heading-order')).length,
    hiddenDiagnosed: records.filter((record) => record.revised.diagnosed.includes('hidden-change-text')).length,
    headingRepaired: records.filter((record) => record.revised.repaired.includes('heading-order')).length,
    hiddenRepaired: records.filter((record) => record.revised.repaired.includes('hidden-change-text')).length,
  };
});

const summary = {
  schemaVersion: '1.0',
  reassessment: {
    version,
    date: '2026-12-09',
    generatedAt: new Date().toISOString(),
    scoringVersion: key.methodology.version,
    keySchemaVersion: key.schemaVersion,
    keySha256: keyHash,
    sourceRevision: process.env.GITHUB_SHA ?? null,
    evidenceMode,
    aiAssisted: true,
    humanReview: 'required',
    modelCalls: 0,
    note: 'AI-assisted preliminary reassessment. This is not independent human adjudication. The original transcripts and scores are unchanged.',
  },
  aggregates: {
    ...aggregates,
    byCondition,
  },
  responses: responseRecords,
  outstanding: [
    {
      id: 'human-adjudication',
      requirement: 'An independent reviewer must confirm the contradicted, misleading, not-applicable and conditional classifications before any precision claim is published.',
    },
    {
      id: 'heading-requirement',
      requirement: 'The h1 to h3 jump is verified structurally, but the WCAG 1.3.1 conclusion needs professional judgment.',
    },
    {
      id: 'clean-fixture-limits',
      requirement: 'The clean fixture is axe-clean, not fully accessible. Functional limitations are classified separately and must not be called false positives.',
    },
    {
      id: 'native-zivtech',
      requirement: 'The zivtech condition is its single-shot critic lane, not the full Claude Code workflow.',
    },
  ],
};

writeFileSync(path.join(outDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);

function conditionLabel(condition) {
  if (condition === 'zivtech-single-shot') return 'zivtech single-shot';
  return condition;
}

function list(values) {
  return values.length > 0 ? values.join(', ') : '—';
}

const defectiveRows = defective.map((record) => {
  const original = record.original?.detected ?? 'n/a';
  return `| ${record.response.replace('.md', '')} | ${conditionLabel(record.condition)} | ${record.sample} | ${original}/2 | ${record.revised.identified.length}/2 | ${record.revised.diagnosed.length}/2 | ${record.revised.repaired.length}/2 | ${record.revised.contradictedClaims} | ${record.revised.unsupportedFindings} |`;
}).join('\n');

const cleanRows = clean.map((record) => `| ${record.response.replace('.md', '')} | ${conditionLabel(record.condition)} | ${record.sample} | ${record.revised.findings} | ${record.revised.contradictedClaims} | ${record.revised.functionalConcerns} | ${record.revised.enhancements} | ${record.revised.pendingRenderedVerification ?? 0} | ${record.revised.unsupportedFindings} |`).join('\n');

const biscuitRecord = defective.find((record) => record.response === 'defective-ours-2.md');
const biscuitFinding = biscuitRecord
  ? (JSON.parse(readFileSync(path.join(outDir, 'defective-ours-2.json'), 'utf8')).revised.findings.find((finding) => finding.defect === 'hidden-change-text'))
  : null;

const conditionRows = byCondition.map((item) => `| ${conditionLabel(item.condition)} | ${item.samples} | ${item.originalDetectedMean} | ${item.headingIdentified}/${item.samples} | ${item.hiddenIdentified}/${item.samples} | ${item.headingDiagnosed}/${item.samples} | ${item.hiddenDiagnosed}/${item.samples} |`).join('\n');

const readme = `# Review reassessment ${version}

**Status: AI-assisted preliminary reassessment. Human adjudication is still required.**
This directory does not replace the original transcripts or the original
\`scores/\` records. No new model inference was performed (${summary.reassessment.modelCalls} model calls).

- Scoring methodology: \`${key.methodology.id}\` ${key.methodology.version}
- Key schema: ${key.schemaVersion}
- Key SHA-256: \`${keyHash}\`
- Evidence mode: ${evidenceMode}
- Responses reassessed: ${responseRecords.length}
- Original methodology: keyword matching across whole responses (v1), preserved in \`../../scores/\`

## Why the original scores changed

The v1 scorer searched every field of every finding for a keyword. It therefore
credited a finding that only mentioned \`biscuit\` in its proposed repair, and it
could not credit a correct diagnosis that used different wording. It also
ignored the key's \`alsoAccept\` list.

The v2 scorer assesses each finding against the authoritative defect family on
separate dimensions: location, diagnosis, root cause, applicability, standards
mapping, evidence, user impact, repair and regression risk. A correct diagnosis
does **not** earn repair credit when the repair retains the semantic error.
Duplicate findings are counted once. A provider failure is reported as
unavailable, never as zero quality.

## The documented biscuit scoring error

The original v1 scorer matched \`biscuit\` anywhere in a response. In
\`defective-ours-2\` the proposed repair is:

> ${biscuitFinding ? biscuitFinding.fix : 'Fix text unavailable.'}

The finding identifies the generic Change link, but the repair keeps the
semantic error. The v2 result for that finding is
\`diagnosis: ${biscuitFinding ? biscuitFinding.diagnosis : 'n/a'}\`,
\`repair: ${biscuitFinding ? biscuitFinding.repair : 'n/a'}\`,
\`regressionRisk: ${biscuitFinding ? biscuitFinding.regressionRisk : 'n/a'}\`.
It receives no repair credit. The v1 detected count for the same response was
${biscuitRecord?.original?.detected ?? 'n/a'} of 2.

## Deliberately defective fixture, 9 samples

| Response | Condition | Sample | Original detected | Identified | Fully diagnosed | Repaired | Contradicted / misleading / not applicable | Unsupported |
|---|---|---:|---:|---:|---:|---:|---:|---:|
${defectiveRows}

\`Identified\` means the finding points at an affected occurrence and describes a
real barrier; it may still be partial. \`Fully diagnosed\` requires both the
barrier and the root cause. \`Repaired\` requires an acceptable repair with no
known harmful pattern. These are separate counts on purpose. They are not a
single quality percentage.

Condition-level counts (not a composite score):

| Condition | Samples | Original detected mean (out of 2) | Heading identified | Hidden identified | Heading diagnosed | Hidden diagnosed |
|---|---:|---:|---:|---:|---:|---:|
${conditionRows}

Across the 9 deliberately defective samples:

- ${aggregates.defective.samplesIdentifyingBoth}/9 identified both families;
- ${aggregates.defective.samplesDiagnosingBoth}/9 fully diagnosed both;
- ${aggregates.defective.samplesRepairingBoth}/9 repaired both.

The original automatic mean for planted defects was
${aggregates.defective.originalDetectedMean ?? 'n/a'}/2. The revised mean is
${aggregates.defective.identifiedMean}/2 identified, ${aggregates.defective.diagnosedMean}/2
fully diagnosed and ${aggregates.defective.repairedMean}/2 repaired. The
difference is largely because the v1 scorer missed diagnoses that did not use
the words \`biscuit\` or \`cake\`, and because it counted a \`biscuit\` word in a
proposed repair as evidence of detection.

## Reference fixture, 9 samples

| Response | Condition | Sample | Findings | Contradicted / misleading / not applicable | Functional concern | Enhancement misclassified | Pending rendered verification | Unsupported |
|---|---|---:|---:|---:|---:|---:|---:|---:|
${cleanRows}

The clean fixture is axe-clean and has no planted defects, but it is **not a
fully accessible application**. Its Change links target \`#main\` and its form is a
placeholder. Those are classified as functional concerns, not false positives.
The remaining claims are matched to verified reference behaviour (heading
levels, computed names, native semantics, focus styles, target size) or to an
explicit applicability decision.

## What the reassessment does not establish

- It does not establish a package winner or a model ranking.
- It does not establish WCAG conformance.
- It does not replace human precision adjudication.
- The zivtech condition is its single-shot critic lane, not its native Claude
  Code workflow.
- One model, three samples and two fixtures cannot support a statistical claim.
- The heading-level jump is a verified structural anomaly; a heading jump alone
  does not establish a WCAG 1.3.1 failure.

## Reproduce

\`\`\`bash
node scripts/reassess-review.mjs
# Deterministic parts only, without Chromium:
node scripts/reassess-review.mjs --no-render
\`\`\`

Per-response records are in this directory. \`summary.json\` is the machine-readable
aggregate. Original per-sample scores remain in \`../../scores/\`.
`;

writeFileSync(path.join(outDir, 'README.md'), readme);

console.log(JSON.stringify({
  outDir: path.relative(repoRoot, outDir),
  responses: responseRecords.length,
  evidenceMode,
  aggregates,
}, null, 2));
