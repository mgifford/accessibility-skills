#!/usr/bin/env node
// Tests for the human adjudication workflow.
//
// The tests use a small synthetic queue for semantics and the committed real
// queue for integration. They never write to the repository.

import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildQueue,
  buildStatus,
  decisionTemplate,
  queueCsv,
  queueMarkdown,
  statusMarkdown,
  validateDecisions,
} from '../scripts/lib/review-adjudication.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const adjudicationDir = path.join(repoRoot, 'evals/review/adjudications/2026-12-09-v2');

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

function makeItem(overrides = {}) {
  const reviewId = overrides.reviewId ?? 'a#0';
  return {
    reviewId,
    target: { kind: 'finding', id: reviewId },
    response: 'a.md',
    fixture: 'check-answers-clean',
    condition: 'control',
    sample: 1,
    index: 0,
    selector: 'dd a',
    criterion: ['2.4.4'],
    findingType: 'unspecified',
    findingKind: 'non-defect',
    family: 'change-link-names',
    priority: 'high',
    issue: 'The Change link name is generic.',
    impact: 'Screen-reader users cannot tell which answer it changes.',
    fix: 'Name the answer in the link.',
    preliminary: {
      disposition: 'contradicted',
      location: 'related-element',
      diagnosis: 'incorrect',
      rootCause: 'incorrect',
      applicability: 'misapplied',
      standardsMapping: 'inappropriate',
      evidence: 'contradicted',
      userImpact: 'unsupported',
      repair: 'not-evaluated',
      regressionRisk: 'unknown',
      flags: [],
    },
    claim: null,
    evidenceRefs: ['evals/review/results/cloudflare-2026-12-09/a.md'],
    ...overrides,
  };
}

function makeQueue(items) {
  return {
    schemaVersion: 'review-adjudication-queue/1',
    reviewSet: 'test-v1',
    generatedFrom: 'synthetic',
    keySha256: 'test',
    scoringVersion: '2.0.0',
    fixtures: {},
    total: items.length,
    items,
  };
}

function decision(overrides = {}) {
  return {
    reviewId: 'a#0',
    target: { kind: 'finding', id: 'a#0' },
    decision: 'confirmed-barrier',
    diagnosis: 'confirmed',
    rootCause: 'confirmed',
    standards: 'appropriate',
    repair: 'resolves',
    applicability: 'applies',
    evidenceStatus: 'verified',
    rationale: 'Verified the computed accessible name in Chromium.',
    author: 'reviewer',
    date: '2026-12-10',
    evidenceRefs: ['evals/review/results/cloudflare-2026-12-09/a.md'],
    assistedBy: null,
    supersedes: null,
    ...overrides,
  };
}

const cleanItem = makeItem({ reviewId: 'a#0' });
const defectItem = makeItem({
  reviewId: 'b#0',
  response: 'b.md',
  fixture: 'check-answers-defective',
  condition: 'ours',
  findingKind: 'defect',
  family: 'hidden-change-text',
  priority: 'blocking',
});
const queue = makeQueue([cleanItem, defectItem]);

// Empty decisions are valid but not human-reviewed.
{
  const validation = validateDecisions({ schemaVersion: 'review-adjudications/1', reviewSet: 'test-v1', decisions: [] }, queue);
  check('empty decisions are valid', validation.valid);
  check('empty decisions reviewed count', validation.reviewed === 0);
  check('empty decisions pending count', validation.pending === 2);
  check('empty decisions not human-reviewed', validation.humanReviewed === false);
  check('empty decisions status pending', validation.status === 'pending');
  const status = buildStatus(queue, validation);
  check('empty status precision null', status.precision === null);
  check('empty status pending counts', status.pendingCounts.high === 1 && status.pendingCounts.blocking === 1);
  check('empty status warns', validation.warnings.some((warning) => warning.code === 'empty-decisions'));
}

// A partial review is not human-reviewed.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision()],
  }, queue);
  check('partial review valid', validation.valid);
  check('partial review count', validation.reviewed === 1 && validation.pending === 1);
  check('partial review not human-reviewed', validation.humanReviewed === false);
  check('partial review status partial', validation.status === 'partial');
  const status = buildStatus(queue, validation);
  check('partial review precision null', status.precision === null);
}

// A complete review can be human-reviewed and compute clean-fixture precision.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [
      decision(),
      decision({
        reviewId: 'b#0',
        target: { kind: 'finding', id: 'b#0' },
        decision: 'confirmed-barrier',
      }),
    ],
  }, queue);
  check('complete review valid', validation.valid);
  check('complete review human-reviewed', validation.humanReviewed);
  check('complete review status', validation.status === 'reviewed');
  const status = buildStatus(queue, validation);
  check('complete review precision computed', status.precision?.strict === 1);
  check('complete review family confirmed', status.familyRecall.some((entry) => entry.status === 'confirmed'));
}

// A complete set of decisions with an open question is human-reviewed but not
// fully resolved; precision stays null.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [
      decision(),
      decision({
        reviewId: 'b#0',
        target: { kind: 'finding', id: 'b#0' },
        decision: 'requires-rendered-verification',
        repair: 'not-assessed',
        evidenceStatus: 'inconclusive',
      }),
    ],
  }, queue);
  const status = buildStatus(queue, validation);
  check('open questions: human-reviewed', status.humanReviewed);
  check('open questions: not fully resolved', status.fullyResolved === false);
  check('open questions: count', status.unresolvedDecisions === 1);
  check('open questions: precision null', status.precision === null);
  check('open questions: status Markdown', statusMarkdown(status).includes('OPEN QUESTIONS'));
}

// AI authors cannot complete human review.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [
      decision({ author: 'assistant' }),
      decision({ reviewId: 'b#0', target: { kind: 'finding', id: 'b#0' }, author: 'assistant' }),
    ],
  }, queue);
  check('AI author rejected', validation.errors.some((error) => error.code === 'ai-author'));
  check('AI author prevents human review', validation.humanReviewed === false);
}

// Invalid records are rejected.
{
  const short = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({ rationale: 'short' })],
  }, queue);
  check('short rationale rejected', short.errors.some((error) => error.code === 'short-rationale'));

  const badDecision = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({ decision: 'probably-fine' })],
  }, queue);
  check('unknown decision rejected', badDecision.errors.some((error) => error.code === 'invalid-decision-value'));

  const badDate = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({ date: '2026-02-30' })],
  }, queue);
  check('invalid date rejected', badDate.errors.some((error) => error.code === 'invalid-date'));

  const badRefs = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({ evidenceRefs: 'not-an-array' })],
  }, queue);
  check('invalid evidence refs rejected', badRefs.errors.some((error) => error.code === 'invalid-evidence-refs'));

  const unmatched = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({ target: { kind: 'finding', id: 'missing#0' } })],
  }, queue);
  check('unmatched target rejected', unmatched.errors.some((error) => error.code === 'unmatched-review-id'));
  check('unmatched target does not count as reviewed', unmatched.reviewed === 0);
  check('unmatched target cannot be human-reviewed', unmatched.humanReviewed === false);

  const duplicate = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision(), decision()],
  }, queue);
  check('duplicate reviewId rejected', duplicate.errors.some((error) => error.code === 'duplicate-review-id'));

  const harmful = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [decision({
      decision: 'correct-diagnosis-with-harmful-repair',
      repair: 'resolves',
    })],
  }, queue);
  check('harmful-repair decision requires harmful repair', harmful.errors.some((error) => error.code === 'missing-harmful-repair'));
}

// A pending entry is allowed and does not count as reviewed.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [{ reviewId: 'a#0', target: { kind: 'finding', id: 'a#0' }, decision: null }],
  }, queue);
  check('pending entry valid', validation.valid);
  check('pending entry not reviewed', validation.reviewed === 0);
  check('pending entry no error', validation.errors.length === 0);
}

// Superseding a decision resolves two entries for one target.
{
  const validation = validateDecisions({
    schemaVersion: 'review-adjudications/1',
    reviewSet: 'test-v1',
    decisions: [
      decision({ reviewId: 'old-decision', target: { kind: 'finding', id: 'a#0' }, decision: 'incorrect-diagnosis' }),
      decision({ reviewId: 'new-decision', target: { kind: 'finding', id: 'a#0' }, supersedes: 'old-decision' }),
    ],
  }, queue);
  check('supersedes valid', validation.valid);
  check('supersedes resolves target', validation.effective.get('a#0')?.reviewId === 'new-decision');
  check('supersedes reviewed count', validation.reviewed === 1);
}

// Generated views contain the stable IDs.
{
  const csv = queueCsv(queue);
  check('queue CSV has a header', csv.startsWith('reviewId,'));
  check('queue CSV contains the finding id', csv.includes('a#0'));
  const markdown = queueMarkdown(queue);
  check('queue Markdown contains the finding id', markdown.includes('`a#0`'));
  check('queue Markdown explains the queue is not a result', markdown.includes('not a result'));
  const template = decisionTemplate(queue);
  check('template has one entry per finding', template.decisions.length === 2);
  check('template decisions are pending', template.decisions.every((entry) => entry.decision === null));
  const pendingStatus = buildStatus(queue, validateDecisions({ schemaVersion: 'review-adjudications/1', reviewSet: 'test-v1', decisions: [] }, queue));
  check('status Markdown says pending', statusMarkdown(pendingStatus).includes('PENDING'));
  check('status Markdown says precision not computed', statusMarkdown(pendingStatus).includes('Precision is not computed'));
}

// CLI decision workflow on a temporary copy of the queue.
{
  function tempAdjudication() {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'adj-decide-'));
    cpSync(path.join(adjudicationDir, 'queue.json'), path.join(dir, 'queue.json'));
    writeFileSync(path.join(dir, 'decisions.json'), JSON.stringify({
      schemaVersion: 'review-adjudications/1',
      reviewSet: '2026-12-09-v2',
      decisions: [],
    }, null, 2));
    return dir;
  }

  function decideArgs(dir, extra = []) {
    return [
      path.join(repoRoot, 'scripts/adjudicate-review.mjs'),
      '--decide', 'defective-ours-2#3',
      '--decision', 'correct-diagnosis-with-harmful-repair',
      '--repair', 'harmful',
      '--rationale', "The repair keeps 'biscuit' and retains the semantic error.",
      '--author', 'mgifford',
      '--date', '2026-12-10',
      '--assisted-by', 'DeepSeek-V4.1-Flash',
      '--out', dir,
      ...extra,
    ];
  }

  const dir = tempAdjudication();
  try {
    const result = spawnSync(process.execPath, decideArgs(dir), { cwd: repoRoot, encoding: 'utf8' });
    const decisions = JSON.parse(readFileSync(path.join(dir, 'decisions.json'), 'utf8'));
    const status = JSON.parse(readFileSync(path.join(dir, 'status.json'), 'utf8'));
    check('decide command exits 0', result.status === 0, result.stderr);
    check('decide command writes one decision', decisions.decisions.length === 1);
    check('decide command preserves the human author', decisions.decisions[0].author === 'mgifford');
    check('decide command records AI assistance separately', decisions.decisions[0].assistedBy === 'DeepSeek-V4.1-Flash');
    check('decide command records harmful repair', decisions.decisions[0].repair === 'harmful');
    check('decide command advances reviewed count', status.reviewed === 1 && status.pending === 69);
    check('decide command does not claim human review', status.humanReviewed === false);

    const duplicate = spawnSync(process.execPath, decideArgs(dir), { cwd: repoRoot, encoding: 'utf8' });
    const afterDuplicate = JSON.parse(readFileSync(path.join(dir, 'decisions.json'), 'utf8'));
    check('decide command rejects a duplicate', duplicate.status === 1 && /already exists/i.test(duplicate.stderr));
    check('decide command does not add a duplicate', afterDuplicate.decisions.length === 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const aiDir = tempAdjudication();
  try {
    const result = spawnSync(process.execPath, decideArgs(aiDir, ['--author', 'assistant']), { cwd: repoRoot, encoding: 'utf8' });
    const decisions = JSON.parse(readFileSync(path.join(aiDir, 'decisions.json'), 'utf8'));
    check('decide command rejects an AI author', result.status === 1 && /ai-author/i.test(result.stderr));
    check('decide command does not write an AI decision', decisions.decisions.length === 0);
  } finally {
    rmSync(aiDir, { recursive: true, force: true });
  }

  const dryDir = tempAdjudication();
  try {
    const result = spawnSync(process.execPath, decideArgs(dryDir, ['--dry-run']), { cwd: repoRoot, encoding: 'utf8' });
    const decisions = JSON.parse(readFileSync(path.join(dryDir, 'decisions.json'), 'utf8'));
    const statusExists = existsSync(path.join(dryDir, 'status.json'));
    check('decide --dry-run exits 0', result.status === 0, result.stderr);
    check('decide --dry-run does not write', decisions.decisions.length === 0 && !statusExists);
    check('decide --dry-run prints the record', result.stdout.includes('defective-ours-2#3'));
  } finally {
    rmSync(dryDir, { recursive: true, force: true });
  }

  const nextDir = tempAdjudication();
  try {
    const result = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/adjudicate-review.mjs'), '--next', '--out', nextDir], { cwd: repoRoot, encoding: 'utf8' });
    check('next command exits 0', result.status === 0, result.stderr);
    check('next command shows a critical finding first', result.stdout.includes('clean-ours-2#5') && /critical/i.test(result.stdout));
    check('next command does not choose a decision', /--decision <decision>/.test(result.stdout));
  } finally {
    rmSync(nextDir, { recursive: true, force: true });
  }
}

// Integration with the committed queue and status.
{
  const realQueue = JSON.parse(readFileSync(path.join(adjudicationDir, 'queue.json'), 'utf8'));
  const realDecisions = JSON.parse(readFileSync(path.join(adjudicationDir, 'decisions.json'), 'utf8'));
  const realStatus = JSON.parse(readFileSync(path.join(adjudicationDir, 'status.json'), 'utf8'));
  const validation = validateDecisions(realDecisions, realQueue);
  const computedStatus = buildStatus(realQueue, validation);

  check('real queue has 70 findings', realQueue.total === 70);
  check('real queue has unique ids', new Set(realQueue.items.map((item) => item.reviewId)).size === 70);
  const realPriorityCounts = realQueue.items.reduce((counts, item) => {
    counts[item.priority] = (counts[item.priority] ?? 0) + 1;
    return counts;
  }, {});
  check(
    'real queue priority counts',
    realPriorityCounts.critical === 6
      && realPriorityCounts.blocking === 9
      && realPriorityCounts.high === 54
      && realPriorityCounts.normal === 1,
    JSON.stringify(realPriorityCounts),
  );
  check('real decisions are valid', validation.valid);
  check('real decisions document is an array', Array.isArray(realDecisions.decisions));
  check('real decisions have unique review ids', new Set(realDecisions.decisions.map((decision) => decision.reviewId)).size === realDecisions.decisions.length);
  check('real status reviewed count matches validation', realStatus.reviewed === validation.reviewed);
  check('real status humanReviewed matches computed', realStatus.humanReviewed === computedStatus.humanReviewed);
  check('real status precision matches computed', JSON.stringify(realStatus.precision) === JSON.stringify(computedStatus.precision));
  check('real status matches generated', JSON.stringify(realStatus) === JSON.stringify(computedStatus));
  check('real status Markdown matches generated', readFileSync(path.join(adjudicationDir, 'status.md'), 'utf8') === statusMarkdown(computedStatus));
  check('real queue evidence paths exist', realQueue.items.every((item) => item.evidenceRefs.every((ref) => existsSync(path.join(repoRoot, ref.split('#')[0])))));
  check('adjudication README exists', existsSync(path.join(adjudicationDir, 'README.md')));
  check('adjudication method exists', existsSync(path.join(repoRoot, 'evals/review/ADJUDICATION.md')));

  const result = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/adjudicate-review.mjs'), '--check'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  check('adjudication --check exits 0', result.status === 0, `${result.stderr}`);
  check('adjudication --check reports current', /current/i.test(result.stdout));
}

const failures = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.pass ? '' : ` — ${item.detail}`}`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} review-adjudication tests passed.`);
if (failures.length > 0) process.exit(1);
