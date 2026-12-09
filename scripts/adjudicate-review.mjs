#!/usr/bin/env node
// Generate and validate the human adjudication queue for the review track.
//
// The queue is generated from the versioned reassessment records. Decisions are
// the only human-authored input. The status never claims human review unless
// every queued finding has a resolved decision by a non-AI author.

import {
  existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import {
  buildQueue,
  buildStatus,
  decisionTemplate,
  queueCsv,
  queueMarkdown,
  statusMarkdown,
  validateDecisions,
} from './lib/review-adjudication.mjs';
import { createFixtureEvidence } from './lib/review-evidence.mjs';
import { buildEvidencePack } from './lib/review-evidence-pack.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.lastIndexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const has = (name) => args.includes(name);

const reviewSet = arg('--review-set', '2026-12-09-v2');
const reassessmentDir = path.resolve(
  repoRoot,
  arg('--reassessments', `evals/review/results/cloudflare-2026-12-09/reassessments/${reviewSet}`),
);
const outDir = path.resolve(repoRoot, arg('--out', `evals/review/adjudications/${reviewSet}`));
const decisionsPath = path.resolve(repoRoot, arg('--decisions', path.join(outDir, 'decisions.json')));
const resultsDir = arg('--results', 'evals/review/results/cloudflare-2026-12-09');
const jsonOutput = has('--json');

function usage() {
  return `Usage: node scripts/adjudicate-review.mjs <action> [options]

Actions:
  --init       Create the adjudication directory, empty decisions file, queue and status
  --queue      Regenerate queue.json, queue.csv and queue.md from the reassessment
  --next       Show the highest-priority pending finding and a decision command template
  --evidence ID  Write a source, CSS, accessibility-tree, focus and screenshot pack
  --decide ID  Append one human decision for a finding and regenerate the status
  --validate   Validate decisions.json against the queue
  --report     Validate decisions and regenerate status.json and status.md
  --check      Verify the committed queue and status are current and decisions are valid
  --template   Write decisions.template.json with one pending entry per finding
  --help       Show this help

Decision options (with --decide):
  --decision VALUE        Required. One of the decision values in ADJUDICATION.md
  --rationale TEXT        Required. At least 10 characters
  --author NAME           A human reviewer; defaults to the authenticated gh login
  --date YYYY-MM-DD       Defaults to today's local date
  --diagnosis VALUE       confirmed | partial | incorrect | not-assessed
  --root-cause VALUE      confirmed | partial | not-stated | misleading | not-assessed
  --standards VALUE       appropriate | inappropriate | not-assessed
  --repair VALUE          resolves | partial | harmful | not-assessed | not-applicable
  --applicability VALUE   applies | does-not-apply | conditional | not-assessed
  --evidence-status VALUE verified | unverified | contradicted | inconclusive
  --evidence-ref PATH     Repeatable; defaults to the queue evidence references
  --assisted-by NAME      AI or tool assistance; does not replace the human author
  --review-id ID          New review ID when superseding an earlier decision
  --supersedes ID         Earlier review ID this decision replaces
  --dry-run               Validate and print without writing
  --no-report             Do not regenerate status.json/status.md
  --print                 With --evidence, print the generated Markdown

Options:
  --review-set NAME       Default: 2026-12-09-v2
  --reassessments DIR     Versioned reassessment directory
  --out DIR               Adjudication directory
  --decisions FILE        Decisions file (default: <out>/decisions.json)
  --results DIR           Raw response directory used in evidence links
  --json                  Print machine-readable output

Human review is recorded only when every queued finding has a resolved decision
with a human author, a rationale, a date and valid evidence references. AI
assistance must be recorded in assistedBy; it is not a human author.`;
}

if (has('--help') || has('-h') || args.length === 0) {
  console.log(usage());
  process.exit(0);
}

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function loadReassessment() {
  const summaryPath = path.join(reassessmentDir, 'summary.json');
  const summary = existsSync(summaryPath) ? readJson(summaryPath) : null;
  const records = readdirSync(reassessmentDir)
    .filter((name) => name.endsWith('.json') && name !== 'summary.json')
    .sort()
    .map((name) => readJson(path.join(reassessmentDir, name)))
    .filter((record) => record && record.response && record.revised);
  if (records.length === 0) {
    throw new Error(`No reassessment records found in ${reassessmentDir}`);
  }
  return { summary, records };
}

function buildQueueFromReassessment() {
  const { summary, records } = loadReassessment();
  return buildQueue(records, {
    reviewSet,
    reassessmentDir: path.relative(repoRoot, reassessmentDir).split(path.sep).join('/'),
    resultsDir,
    keySha256: summary?.reassessment?.keySha256 ?? null,
    scoringVersion: summary?.reassessment?.scoringVersion ?? null,
  });
}

function loadQueue() {
  const queuePath = path.join(outDir, 'queue.json');
  if (!existsSync(queuePath)) {
    throw new Error(`Queue not found at ${queuePath}. Run --queue first.`);
  }
  return readJson(queuePath);
}

function loadDecisions() {
  if (!existsSync(decisionsPath)) {
    throw new Error(`Decisions file not found at ${decisionsPath}. Run --init first.`);
  }
  return readJson(decisionsPath);
}

function writeQueue(queue) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'queue.json'), `${JSON.stringify(queue, null, 2)}\n`);
  writeFileSync(path.join(outDir, 'queue.csv'), queueCsv(queue));
  writeFileSync(path.join(outDir, 'queue.md'), queueMarkdown(queue));
}

function writeStatus(queue, validation) {
  const status = buildStatus(queue, validation);
  writeFileSync(path.join(outDir, 'status.json'), `${JSON.stringify(status, null, 2)}\n`);
  writeFileSync(path.join(outDir, 'status.md'), statusMarkdown(status));
  return status;
}

function mapDiagnosis(value) {
  return { correct: 'confirmed', partial: 'partial', incorrect: 'incorrect' }[value] ?? 'not-assessed';
}

function mapRootCause(value) {
  return { correct: 'confirmed', partial: 'partial', 'not-stated': 'not-stated', misleading: 'misleading' }[value] ?? 'not-assessed';
}

function mapStandards(value) {
  if (value === 'appropriate') return 'appropriate';
  if (['inappropriate', 'overstated', 'mixed'].includes(value)) return 'inappropriate';
  return 'not-assessed';
}

function mapRepair(value) {
  return { resolves: 'resolves', partial: 'partial', harmful: 'harmful' }[value] ?? 'not-assessed';
}

function mapApplicability(value) {
  return {
    applies: 'applies',
    conditional: 'conditional',
    'does-not-apply': 'does-not-apply',
    enhancement: 'does-not-apply',
  }[value] ?? 'not-assessed';
}

function mapEvidence(value) {
  if (value === 'supported' || value === 'measured') return 'verified';
  if (value === 'contradicted') return 'contradicted';
  if (value === 'inconclusive' || value === 'unverified') return 'inconclusive';
  return 'unverified';
}

function evidenceFlags() {
  const refs = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === '--evidence-ref') refs.push(args[index + 1]);
  }
  return refs.filter((ref) => typeof ref === 'string' && ref.trim());
}

function defaultAuthor() {
  const configured = process.env.ADJUDICATION_AUTHOR;
  if (configured && configured.trim()) return configured.trim();
  const gh = spawnSync('gh', ['api', 'user', '--jq', '.login'], { encoding: 'utf8', timeout: 5000 });
  if (gh.status === 0 && gh.stdout.trim()) return gh.stdout.trim();
  const git = spawnSync('git', ['config', '--get', 'user.name'], { encoding: 'utf8', timeout: 5000 });
  if (git.status === 0 && git.stdout.trim()) return git.stdout.trim();
  return '';
}

function defaultDate() {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function printValidation(validation) {
  console.log(`Decisions: ${validation.decisionCount}; reviewed: ${validation.reviewed}/${validation.reviewed + validation.pending}; pending: ${validation.pending}`);
  console.log(`Human-reviewed: ${validation.humanReviewed ? 'yes' : 'no'}`);
  if (validation.errors.length > 0) {
    console.error(`\n${validation.errors.length} error(s):`);
    for (const error of validation.errors) console.error(`- ${error.code}: ${error.message}`);
  }
  if (validation.warnings.length > 0) {
    console.log(`\n${validation.warnings.length} warning(s):`);
    for (const warning of validation.warnings) console.log(`- ${warning.code}: ${warning.message}`);
  }
}

try {
  if (has('--init')) {
    mkdirSync(outDir, { recursive: true });
    if (!existsSync(decisionsPath)) {
      writeFileSync(decisionsPath, `${JSON.stringify({
        schemaVersion: 'review-adjudications/1',
        reviewSet,
        decisions: [],
      }, null, 2)}\n`);
      console.log(`Wrote empty decisions file: ${path.relative(repoRoot, decisionsPath)}`);
    } else {
      console.log(`Kept existing decisions file: ${path.relative(repoRoot, decisionsPath)}`);
    }
    const queue = buildQueueFromReassessment();
    writeQueue(queue);
    const decisions = loadDecisions();
    const validation = validateDecisions(decisions, queue);
    const status = writeStatus(queue, validation);
    console.log(`Wrote ${queue.total} findings to ${path.relative(repoRoot, outDir)}.`);
    console.log(`Human-reviewed: ${status.humanReviewed ? 'yes' : 'no'} (${status.reviewed}/${status.queueSize} reviewed).`);
    process.exit(validation.valid ? 0 : 1);
  }

  if (has('--queue')) {
    const queue = buildQueueFromReassessment();
    writeQueue(queue);
    console.log(`Wrote ${queue.total} findings to ${path.relative(repoRoot, outDir)}.`);
    process.exit(0);
  }

  if (has('--template')) {
    const queue = loadQueue();
    const template = decisionTemplate(queue);
    const templatePath = path.join(outDir, 'decisions.template.json');
    writeFileSync(templatePath, `${JSON.stringify(template, null, 2)}\n`);
    console.log(`Wrote ${template.decisions.length} pending entries to ${path.relative(repoRoot, templatePath)}.`);
    process.exit(0);
  }

  if (has('--next')) {
    const queue = loadQueue();
    const decisions = loadDecisions();
    const validation = validateDecisions(decisions, queue);
    const order = { critical: 0, blocking: 1, high: 2, normal: 3 };
    const pending = queue.items
      .filter((item) => !validation.effective.has(item.reviewId))
      .sort((a, b) => (order[a.priority] - order[b.priority]) || a.reviewId.localeCompare(b.reviewId));
    const item = pending[0] ?? null;
    if (jsonOutput) {
      console.log(JSON.stringify({ item, reviewed: validation.reviewed, pending: validation.pending }, null, 2));
    } else if (!item) {
      console.log('No pending findings.');
    } else {
      console.log(`Next finding: ${item.reviewId} (${item.priority})`);
      console.log(`Selector: ${item.selector ?? ''}`);
      console.log(`Preliminary: ${item.preliminary.disposition}; location ${item.preliminary.location}; diagnosis ${item.preliminary.diagnosis}; repair ${item.preliminary.repair}`);
      console.log(`Issue: ${item.issue}`);
      console.log(`Impact: ${item.impact}`);
      console.log(`Proposed fix: ${item.fix}`);
      console.log(`Evidence: ${item.evidenceRefs.join('; ')}`);
      console.log('');
      console.log('Generate the evidence pack with:');
      console.log(`  node scripts/adjudicate-review.mjs --evidence ${item.reviewId}`);
      console.log('');
      console.log('Record a decision with:');
      console.log(`  node scripts/adjudicate-review.mjs --decide ${item.reviewId} \\`);
      console.log('    --decision <decision> --rationale "<what you checked>"');
      console.log('--author and --date default to the gh login and today.');
      console.log('Decision values: see evals/review/ADJUDICATION.md');
    }
    process.exit(0);
  }

  if (has('--evidence')) {
    const targetId = arg('--evidence');
    if (!targetId || targetId.startsWith('--')) {
      console.error('--evidence requires a finding reviewId, for example clean-ours-2#5.');
      process.exit(2);
    }
    const queue = loadQueue();
    const item = queue.items.find((entry) => entry.reviewId === targetId);
    if (!item) {
      console.error(`Unknown finding: ${targetId}`);
      process.exit(1);
    }
    const key = JSON.parse(readFileSync(path.join(repoRoot, 'evals/review/key.json'), 'utf8'));
    const fixture = key.fixtures?.[item.fixture];
    if (!fixture) {
      console.error(`Unknown fixture for ${targetId}: ${item.fixture}`);
      process.exit(1);
    }
    const responseRef = item.evidenceRefs.find((ref) => ref.endsWith('.md'));
    if (!responseRef) {
      console.error(`No raw response reference for ${targetId}.`);
      process.exit(1);
    }
    const evidence = await createFixtureEvidence(path.join(repoRoot, 'evals/review', fixture.file));
    try {
      const pack = await buildEvidencePack({
        item,
        fixturePath: path.join(repoRoot, 'evals/review', fixture.file),
        responsePath: path.resolve(repoRoot, responseRef),
        outDir,
        evidence,
      });
      if (jsonOutput) {
        console.log(JSON.stringify({
          reviewId: item.reviewId,
          dir: path.relative(repoRoot, pack.dir),
          files: pack.files,
          markdown: pack.markdown,
        }, null, 2));
      } else {
        console.log(`Wrote evidence pack to ${path.relative(repoRoot, path.join(pack.dir, 'evidence.md'))}`);
        console.log(`Screenshots: ${pack.files.length}`);
        if (has('--print')) console.log(`\n${pack.markdown}`);
        else console.log('Open evidence.md to review the current source, matching CSS, accessibility tree, focus screenshots and proposed repair.');
      }
    } finally {
      await evidence.close();
    }
    process.exit(0);
  }

  if (has('--decide')) {
    const targetId = arg('--decide');
    if (!targetId || targetId.startsWith('--')) {
      console.error('--decide requires a finding reviewId, for example defective-ours-2#3.');
      process.exit(2);
    }
    const queue = loadQueue();
    const item = queue.items.find((entry) => entry.reviewId === targetId);
    if (!item) {
      console.error(`Unknown finding: ${targetId}`);
      process.exit(1);
    }
    const decisions = loadDecisions();
    const decisionValue = arg('--decision');
    if (!decisionValue) {
      console.error('--decision is required. See evals/review/ADJUDICATION.md.');
      process.exit(2);
    }
    const rationale = arg('--rationale', '');
    const author = arg('--author', defaultAuthor());
    const date = arg('--date', defaultDate());
    if (!jsonOutput && !has('--author')) console.log(`Using author ${author || '(none found; pass --author)'}.`);
    if (!jsonOutput && !has('--date')) console.log(`Using date ${date}.`);
    const reviewIdOverride = arg('--review-id', targetId);
    const supersedes = arg('--supersedes', null);
    const evidenceRefs = evidenceFlags();

    const resolvedExisting = decisions.decisions.find((entry) => (
      entry?.target?.id === targetId && entry.decision != null
    ));
    if (resolvedExisting && !supersedes) {
      console.error(`A decision already exists for ${targetId}.`);
      console.error(`Use --review-id ${targetId}-v2 --supersedes ${resolvedExisting.reviewId} to replace it.`);
      process.exit(1);
    }
    if (supersedes && decisions.decisions.some((entry) => entry?.reviewId === reviewIdOverride)) {
      console.error(`reviewId ${reviewIdOverride} already exists; choose a new --review-id for the replacement.`);
      process.exit(1);
    }

    const record = {
      reviewId: reviewIdOverride,
      target: { kind: 'finding', id: targetId },
      decision: decisionValue,
      diagnosis: arg('--diagnosis', mapDiagnosis(item.preliminary.diagnosis)),
      rootCause: arg('--root-cause', mapRootCause(item.preliminary.rootCause)),
      standards: arg('--standards', mapStandards(item.preliminary.standardsMapping)),
      repair: arg('--repair', mapRepair(item.preliminary.repair)),
      applicability: arg('--applicability', mapApplicability(item.preliminary.applicability)),
      evidenceStatus: arg('--evidence-status', mapEvidence(item.preliminary.evidence)),
      rationale,
      author,
      date,
      evidenceRefs: evidenceRefs.length > 0 ? evidenceRefs : item.evidenceRefs,
      assistedBy: arg('--assisted-by', null) ?? null,
      supersedes: supersedes ?? null,
    };

    const pendingIndex = decisions.decisions.findIndex((entry) => (
      entry?.reviewId === reviewIdOverride && entry.decision == null
    ));
    if (pendingIndex >= 0) decisions.decisions[pendingIndex] = record;
    else decisions.decisions.push(record);

    const validation = validateDecisions(decisions, queue);
    if (!validation.valid) {
      console.error(`Decision for ${targetId} is not valid; nothing was written.`);
      for (const error of validation.errors) console.error(`- ${error.code}: ${error.message}`);
      process.exit(1);
    }

    if (has('--dry-run')) {
      console.log(JSON.stringify({ record, validation: { reviewed: validation.reviewed, pending: validation.pending, humanReviewed: validation.humanReviewed, warnings: validation.warnings } }, null, 2));
      process.exit(0);
    }

    writeFileSync(decisionsPath, `${JSON.stringify(decisions, null, 2)}\n`);
    let status = null;
    if (!has('--no-report')) status = writeStatus(queue, validation);
    if (jsonOutput) {
      console.log(JSON.stringify({ record, status }, null, 2));
    } else {
      console.log(`Recorded decision for ${targetId}: ${decisionValue}.`);
      console.log(`Reviewed: ${validation.reviewed}/${queue.total}; pending: ${validation.pending}; human-reviewed: ${validation.humanReviewed ? 'yes' : 'no'}.`);
      if (status && status.unresolvedDecisions > 0) {
        console.log(`Open questions: ${status.unresolvedDecisions}; precision remains null.`);
      }
      if (validation.warnings.length > 0) {
        for (const warning of validation.warnings) console.log(`Warning: ${warning.code}: ${warning.message}`);
      }
    }
    process.exit(0);
  }

  if (has('--validate')) {
    const queue = loadQueue();
    const decisions = loadDecisions();
    const validation = validateDecisions(decisions, queue);
    if (jsonOutput) console.log(JSON.stringify({ valid: validation.valid, ...validation, effective: undefined }, null, 2));
    else printValidation(validation);
    process.exit(validation.valid ? 0 : 1);
  }

  if (has('--report')) {
    const queue = loadQueue();
    const decisions = loadDecisions();
    const validation = validateDecisions(decisions, queue);
    const status = writeStatus(queue, validation);
    if (jsonOutput) console.log(JSON.stringify(status, null, 2));
    else {
      printValidation(validation);
      console.log(`Wrote ${path.relative(repoRoot, path.join(outDir, 'status.json'))} and status.md.`);
    }
    process.exit(validation.valid ? 0 : 1);
  }

  if (has('--check')) {
    const generatedQueue = buildQueueFromReassessment();
    const committedQueuePath = path.join(outDir, 'queue.json');
    if (!existsSync(committedQueuePath)) {
      console.error(`Queue not found at ${path.relative(repoRoot, committedQueuePath)}. Run --queue.`);
      process.exit(1);
    }
    const committedQueue = readJson(committedQueuePath);
    if (!isDeepStrictEqual(generatedQueue, committedQueue)) {
      console.error('Committed queue is stale. Run --queue and review the diff.');
      process.exit(1);
    }

    const decisions = loadDecisions();
    const validation = validateDecisions(decisions, committedQueue);
    const generatedStatus = buildStatus(committedQueue, validation);
    const statusPath = path.join(outDir, 'status.json');
    if (!existsSync(statusPath)) {
      console.error(`Status not found at ${path.relative(repoRoot, statusPath)}. Run --report.`);
      process.exit(1);
    }
    const committedStatus = readJson(statusPath);
    if (!isDeepStrictEqual(generatedStatus, committedStatus)) {
      console.error('Committed adjudication status is stale. Run --report and review the diff.');
      process.exit(1);
    }
    if (jsonOutput) console.log(JSON.stringify({ current: true, ...generatedStatus }, null, 2));
    else {
      console.log('Adjudication records are current.');
      console.log(`Human-reviewed: ${generatedStatus.humanReviewed ? 'yes' : 'no'} (${generatedStatus.reviewed}/${generatedStatus.queueSize}).`);
    }
    process.exit(validation.valid ? 0 : 1);
  }

  console.error(`Unknown action.\\n\\n${usage()}`);
  process.exit(2);
} catch (error) {
  console.error(error.stack ?? error.message);
  process.exit(1);
}
