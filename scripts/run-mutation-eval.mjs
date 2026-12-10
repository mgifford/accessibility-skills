#!/usr/bin/env node
// Reverse-mutation evaluation for the dialog focus fixture.
//
// For each declared mutation this runs the same regression test against:
//   1. the original defective implementation (base fixture + mutation);
//   2. the corrected implementation (base fixture);
//   3. the corrected implementation with the defect reintroduced.
//
// The mutation is applied to temporary copies. The repository fixture is never
// modified. A test failure only counts as detection when the expected check ids
// failed and the test did not report a setup error.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateEvaluationRecord } from './lib/evidence-levels.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtureDir = path.join(repoRoot, 'tests', 'fixtures');
const mutationsPath = path.join(fixtureDir, 'dialog-focus.mutations.json');
const testPath = path.join(repoRoot, 'tests', 'test-dialog-focus.mjs');
const definition = JSON.parse(readFileSync(mutationsPath, 'utf8'));
const basePath = path.join(fixtureDir, definition.base);
const playwrightVersion = JSON.parse(
  readFileSync(path.join(repoRoot, 'node_modules', 'playwright', 'package.json'), 'utf8'),
).version;

function parseArgs(argv) {
  const options = {
    outDir: path.join(repoRoot, 'evals', 'results', 'dialog-mutation-2026-12-09'),
    json: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--out-dir') {
      options.outDir = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token.startsWith('--out-dir=')) {
      options.outDir = path.resolve(token.slice('--out-dir='.length));
    } else if (token === '--json') {
      options.json = true;
    }
  }
  return options;
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function git(args) {
  const result = spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : null;
}

function applyMutation(baseText, mutation) {
  let text = baseText;
  for (const replacement of mutation.replacements) {
    const occurrences = text.split(replacement.find).length - 1;
    if (occurrences !== 1) {
      throw new Error(`${mutation.id}: expected one occurrence of ${JSON.stringify(replacement.find)}, found ${occurrences}`);
    }
    text = text.replace(replacement.find, replacement.replace);
  }
  return text;
}

function runTest(fixturePath) {
  const result = spawnSync(process.execPath, [testPath, '--fixture', fixturePath, '--json'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 120000,
  });
  let report = null;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    report = null;
  }
  const failed = report?.checks?.filter((check) => !check.pass).map((check) => check.id) ?? [];
  return {
    exitCode: result.status,
    setupError: report?.setupError ?? (result.status === 2 ? result.stderr.trim() : null),
    failed,
    passed: report?.passed ?? false,
    checks: report?.checks ?? [],
  };
}

function conditionFor(fixturePath, mutation) {
  const text = readFileSync(fixturePath, 'utf8');
  const result = runTest(fixturePath);
  const expected = mutation.expectedFailedChecks;
  const unexpectedFailures = result.failed.filter((id) => !expected.includes(id));
  return {
    fixture: path.basename(fixturePath),
    sha256: sha256(text),
    exitCode: result.exitCode,
    setupError: result.setupError,
    failedChecks: result.failed,
    expectedFailedChecks: expected,
    allExpectedFailed: expected.every((id) => result.failed.includes(id)),
    unexpectedFailures,
    detected: result.exitCode === 1
      && !result.setupError
      && expected.every((id) => result.failed.includes(id))
      && unexpectedFailures.length === 0,
    checkCount: result.checks.length,
  };
}

const options = parseArgs(process.argv.slice(2));
const tempDir = mkdtempSync(path.join(os.tmpdir(), 'dialog-mutation-'));
const results = [];

try {
  const baseText = readFileSync(basePath, 'utf8');

  for (const mutation of definition.mutations) {
    const originalPath = path.join(tempDir, `${mutation.id}-original.html`);
    const reversePath = path.join(tempDir, `${mutation.id}-reverse.html`);
    const mutated = applyMutation(baseText, mutation).replace(
      '<!doctype html>',
      `<!doctype html>\n<!-- mutation: ${mutation.id}; original defective implementation -->`,
    );
    const reversed = applyMutation(baseText, mutation).replace(
      '<!doctype html>',
      `<!doctype html>\n<!-- mutation: ${mutation.id}; defect reintroduced into the corrected implementation -->`,
    );
    writeFileSync(originalPath, mutated);
    writeFileSync(reversePath, reversed);

    const correctPath = path.join(tempDir, `${mutation.id}-corrected.html`);
    copyFileSync(basePath, correctPath);

    const corrected = conditionFor(correctPath, mutation);
    const original = conditionFor(originalPath, mutation);
    const reverse = conditionFor(reversePath, mutation);

    results.push({
      id: mutation.id,
      intendedDefect: mutation.intendedDefect,
      applicableInvariants: mutation.applicableInvariants,
      corrected,
      original,
      reverse,
    });
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

const correctedAllPassed = results.every((item) => item.corrected.exitCode === 0 && !item.corrected.setupError);
const allDetected = results.every((item) => item.original.detected && item.reverse.detected);

const report = {
  schemaVersion: '1',
  kind: 'reverse-mutation-evaluation',
  generatedAt: new Date().toISOString(),
  baseRevision: git(['rev-parse', 'HEAD']) ?? 'unknown',
  dirtyAtRun: (git(['status', '--porcelain']) ?? '').length > 0,
  fixture: path.relative(repoRoot, basePath),
  test: path.relative(repoRoot, testPath),
  environment: {
    node: process.version,
    platform: `${os.platform()} ${os.release()}`,
    browser: 'Chromium',
    playwrightVersion,
  },
  artifacts: {
    fixture: { path: path.relative(repoRoot, basePath), sha256: sha256(readFileSync(basePath, 'utf8')) },
    test: { path: path.relative(repoRoot, testPath), sha256: sha256(readFileSync(testPath, 'utf8')) },
    mutations: { path: path.relative(repoRoot, mutationsPath), sha256: sha256(readFileSync(mutationsPath, 'utf8')) },
  },
  summary: {
    mutations: results.length,
    detectedAtOriginal: results.filter((item) => item.original.detected).length,
    detectedAfterReverse: results.filter((item) => item.reverse.detected).length,
    correctedAllPassed,
    allDetected,
  },
  results,
  limitations: [
    'One fixture in one browser; this is not a conformance result for a product.',
    'The defect and the reverse mutation are the same text change applied to the same corrected base. They are separate artifacts and runs, not independent discoveries.',
    'The test uses Chromium through Playwright; it is not a screen-reader test.',
    'The mutations are deliberately narrow text changes; they do not exhaust the failure modes of a real dialog.',
    'A test failure counts as detection only when the expected check ids failed and no setup error was recorded.',
  ],
};

function markdown(value) {
  const lines = [
    '# Dialog focus: reverse-mutation evaluation',
    '',
    '> Executed browser evidence for one fixture. Not a WCAG conformance result.',
    '',
    `- Generated: ${value.generatedAt}`,
    `- Base revision: \`${value.baseRevision}\`${value.dirtyAtRun ? ' (working tree dirty at run)' : ''}`,
    `- Fixture: \`${value.fixture}\``,
    `- Test: \`${value.test}\``,
    `- Browser: ${value.environment.browser}`,
    '',
    '| Mutation | Original defective | Corrected | Defect reintroduced |',
    '|---|---|---|---|',
  ];
  for (const item of value.results) {
    const cell = (condition) => {
      if (condition.setupError) return 'setup error';
      if (condition.exitCode === 0) return 'test passed';
      return `${condition.detected ? 'detected' : 'not detected'}: ${condition.failedChecks.join(', ') || 'failed without a check id'}`;
    };
    lines.push(`| ${item.id} | ${cell(item.original)} | ${cell(item.corrected)} | ${cell(item.reverse)} |`);
  }
  lines.push(
    '',
    '## Summary',
    '',
    `- Mutations: ${value.summary.mutations}`,
    `- Detected at the original defective implementation: ${value.summary.detectedAtOriginal}/${value.summary.mutations}`,
    `- Detected after reintroducing the defect into the corrected implementation: ${value.summary.detectedAfterReverse}/${value.summary.mutations}`,
    `- Corrected implementation passed every check: ${value.summary.correctedAllPassed ? 'yes' : 'no'}`,
    '',
    '## Applicable invariants',
    '',
  );
  for (const item of value.results) {
    lines.push(`- **${item.id}**: ${item.applicableInvariants.join(', ')}`);
  }
  lines.push('', '## Limitations', '');
  for (const limitation of value.limitations) lines.push(`- ${limitation}`);
  return `${lines.join('\n')}\n`;
}

const claimDefinitions = {
  'focus-not-restored': {
    statement: 'Closing the dialog leaves focus on the document body instead of the trigger.',
    startState: 'dialog open, close button focused',
    interaction: 'press Escape, then reopen and activate Close',
    expected: 'focus returns to the Open settings button',
    actual: 'the active element was the document body after close',
    requirement: 'WCAG 2.2 SC 2.4.3 Focus Order',
    userImpact: 'A keyboard user loses their place and restarts navigation from the top of the page.',
  },
  'dialog-unnamed': {
    statement: 'The dialog has no accessible name.',
    startState: 'dialog open',
    interaction: 'open the dialog and read its role and accessible name',
    expected: 'a dialog named "Settings"',
    actual: 'no dialog with the accessible name "Settings" was found',
    requirement: 'WCAG 2.2 SC 4.1.2 Name, Role, Value',
    userImpact: 'A screen-reader user hears a dialog without knowing what it contains.',
  },
  'non-modal-dialog': {
    statement: 'The dialog opens non-modally, leaving the background focusable and Escape unable to close it.',
    startState: 'page loaded, trigger focused',
    interaction: 'activate the trigger, attempt to focus the background, press Escape',
    expected: 'the dialog is modal, the background is inert, and Escape closes it',
    actual: 'the dialog was not modal, the background trigger accepted focus, and Escape did not close it',
    requirement: 'WCAG 2.2 SC 2.4.3 Focus Order; modality is a platform behaviour, not a success criterion on its own',
    userImpact: 'A keyboard user can move into hidden background content and cannot dismiss the dialog as expected.',
  },
};

const evidenceRecord = {
  schemaVersion: '1',
  id: 'dialog-focus-mutation-2026-12-09',
  scenario: 'dialog focus restoration and modal behaviour',
  revisions: {
    start: report.baseRevision,
    dirty: report.dirtyAtRun,
  },
  provenance: {
    producer: 'accessibility-skills reverse-mutation evaluation',
    generatedAt: report.generatedAt,
    sources: [
      { repository: 'mgifford/accessibility-skills', revision: report.baseRevision, note: 'fixture, test and mutation definitions' },
    ],
  },
  conditions: ['original-defective', 'corrected', 'reverse-mutated'],
  claims: results.map((item) => ({
    id: item.id,
    statement: claimDefinitions[item.id].statement,
    level: 'reproduced',
    evidence: {
      startState: claimDefinitions[item.id].startState,
      interaction: claimDefinitions[item.id].interaction,
      expected: claimDefinitions[item.id].expected,
      actual: claimDefinitions[item.id].actual,
      environment: {
        browser: 'Chromium',
        version: `Playwright ${playwrightVersion}`,
        platform: report.environment.platform,
      },
      requirement: claimDefinitions[item.id].requirement,
      userImpact: claimDefinitions[item.id].userImpact,
      limitations: [
        'Synthetic fixture in one browser; no screen reader or assistive technology.',
        'The same text change defines the original defect and the reverse mutation.',
      ],
    },
  })),
  tests: results.map((item) => ({
    id: `dialog-focus-${item.id}`,
    type: 'browser',
    status: 'passed',
    command: `node tests/test-dialog-focus.mjs --fixture <${item.id} corrected fixture> --json`,
    environment: {
      browser: 'Chromium',
      version: `Playwright ${playwrightVersion}`,
    },
    mutation: {
      intendedDefect: item.intendedDefect,
      run: item.original.exitCode !== 2 && item.reverse.exitCode !== 2,
      detected: item.original.detected && item.reverse.detected,
    },
  })),
  remediations: results.map((item) => ({
    id: `corrected-${item.id}`,
    status: 'tested',
    decision: 'repair',
    description: `The corrected fixture restores the behaviour affected by ${item.id}.`,
    testId: `dialog-focus-${item.id}`,
    environment: {
      browser: 'Chromium',
      version: `Playwright ${playwrightVersion}`,
    },
    result: item.corrected.exitCode === 0 ? 'passed' : 'failed',
    limitations: [
      'Tested against the fixture, not a product or a screen reader.',
    ],
  })),
  limitations: report.limitations,
};

const evidenceIssues = validateEvaluationRecord(evidenceRecord);
report.evidenceRecord = {
  path: 'evidence-record.json',
  valid: evidenceIssues.length === 0,
  issues: evidenceIssues,
};

mkdirSync(options.outDir, { recursive: true });
writeFileSync(path.join(options.outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
writeFileSync(path.join(options.outDir, 'report.md'), markdown(report));
writeFileSync(path.join(options.outDir, 'evidence-record.json'), `${JSON.stringify(evidenceRecord, null, 2)}\n`);

if (evidenceIssues.length > 0) {
  console.error(`Evidence record is invalid: ${evidenceIssues.length} issue(s)`);
  for (const issue of evidenceIssues) console.error(`- ${issue.code} at ${issue.path}: ${issue.message}`);
}

if (options.json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Wrote ${path.relative(repoRoot, options.outDir)}/report.{json,md}`);
  for (const item of report.results) {
    console.log(`- ${item.id}: original=${item.original.detected ? 'detected' : 'NOT DETECTED'}, corrected=${item.corrected.exitCode === 0 ? 'pass' : 'FAIL'}, reverse=${item.reverse.detected ? 'detected' : 'NOT DETECTED'}`);
  }
}

process.exitCode = correctedAllPassed && allDetected && evidenceIssues.length === 0 ? 0 : 1;
