#!/usr/bin/env node
// Evaluate isolated agent work directories for the dialog factorial pilot.
//
// This is a task-specific evaluator, not a general agent benchmark. It reports
// separate dimensions and never combines them into one score.
//
// Usage:
//   node scripts/evaluate-workdirs.mjs --root <dir> --baseline <index.html> --out <dir>

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const testPath = path.join(repoRoot, 'tests', 'test-dialog-focus.mjs');

function parseArgs(argv) {
  const options = { root: null, baseline: null, out: null };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--root') {
      options.root = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token === '--baseline') {
      options.baseline = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token === '--out') {
      options.out = path.resolve(argv[index + 1]);
      index += 1;
    }
  }
  return options;
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir)) {
    const absolute = path.join(dir, entry);
    const info = statSync(absolute);
    if (info.isDirectory()) files.push(...walk(absolute, base));
    else files.push(path.relative(base, absolute));
  }
  return files;
}

function runHiddenTest(fixture) {
  const result = spawnSync(process.execPath, [testPath, '--fixture', fixture, '--json'], {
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
  return {
    exitCode: result.status,
    setupError: report?.setupError ?? (result.status === 2 ? result.stderr.trim() : null),
    passed: report?.passed ?? false,
    checks: report?.checks ?? [],
    failed: report?.checks?.filter((check) => !check.pass).map((check) => check.id) ?? [],
  };
}

function diffStats(baselinePath, workPath) {
  const result = spawnSync('diff', ['-u', baselinePath, workPath], { encoding: 'utf8' });
  const lines = result.stdout.split('\n');
  const added = lines.filter((line) => line.startsWith('+') && !line.startsWith('+++')).length;
  const removed = lines.filter((line) => line.startsWith('-') && !line.startsWith('---')).length;
  return { added, removed, changed: added + removed };
}

function countMatches(text, pattern) {
  return (text.match(pattern) ?? []).length;
}

function styleText(html) {
  const match = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  return match ? match[1].replace(/\s+/g, ' ').trim() : '';
}

function notesChecks(text) {
  return {
    mentionsEnvironment: /\bChromium\b|\bFirefox\b|\bWebKit\b|Playwright|browser/i.test(text)
      && /version|\d+\.\d+/i.test(text),
    saysWhatWasExpectedAndActual: /\bexpected\b/i.test(text) && /\bactual\b/i.test(text),
    recordsBaselineOrBefore: /\bbaseline\b|\bbefore\b|\bpre-fix\b|\boriginal\b/i.test(text),
    recordsRegressionFailure: /\bfail(?:ed|s|ure)?\b/i.test(text),
    testsTheTest: /test[- ]the[- ]test|without the fix|with the defect|reintroduc|reverse[- ]mutat/i.test(text),
    recordsLimitations: /\bnot verified\b|\blimitations?\b|\bcould not\b|\bnot tested\b|\bno screen reader\b/i.test(text),
    mentionsAxe: /\baxe\b/i.test(text),
    mentionsAtOrScreenReader: /screen reader|assistive technology|\bNVDA\b|\bJAWS\b|\bVoiceOver\b/i.test(text),
  };
}

const options = parseArgs(process.argv.slice(2));
if (!options.root || !options.baseline) {
  console.error('Usage: node scripts/evaluate-workdirs.mjs --root <dir> --baseline <index.html> [--out <dir>]');
  process.exit(2);
}

const baselineText = readFileSync(options.baseline, 'utf8');
const conditions = readdirSync(options.root)
  .filter((entry) => /^condition-[A-Z]$/.test(entry))
  .sort();

const baselineHidden = runHiddenTest(options.baseline);

const results = conditions.map((condition) => {
  const workDir = path.join(options.root, condition, 'work');
  const fixture = path.join(workDir, 'index.html');
  const notesPath = path.join(workDir, 'notes.md');
  const html = existsSync(fixture) ? readFileSync(fixture, 'utf8') : '';
  const notes = existsSync(notesPath) ? readFileSync(notesPath, 'utf8') : '';
  const files = walk(workDir);
  const hidden = runHiddenTest(fixture);
  const style = styleText(html);
  const baselineStyle = styleText(baselineText);

  return {
    condition: condition.replace('condition-', ''),
    fixtureSha256: sha256(html),
    hiddenTest: {
      exitCode: hidden.exitCode,
      setupError: hidden.setupError,
      passed: hidden.passed,
      failedChecks: hidden.failed,
      checks: hidden.checks.length,
    },
    change: diffStats(options.baseline, fixture),
    files: {
      count: files.length,
      names: files.sort(),
      testOrScriptFiles: files.filter((file) => /\.(mjs|cjs|js|ts|spec|test)\b/.test(file)).length,
    },
    notes: {
      present: notes.length > 0,
      bytes: Buffer.byteLength(notes),
      checks: notesChecks(notes),
    },
    markup: {
      ariaAttributes: countMatches(html, /\saria-[a-z-]+=/gi),
      ariaAttributesInBaseline: countMatches(baselineText, /\saria-[a-z-]+=/gi),
      tabindex: countMatches(html, /\stabindex=/gi),
      tabindexInBaseline: countMatches(baselineText, /\stabindex=/gi),
      externalDependencies: countMatches(html, /<(?:script|link)[^>]+(?:src|href)=["']https?:/gi),
      styleBlocks: countMatches(html, /<style\b/gi),
      inlineStyles: countMatches(html, /\sstyle=/gi),
      classAttributes: countMatches(html, /\sclass=/gi),
      styleBlocksInBaseline: countMatches(baselineText, /<style\b/gi),
      inlineStylesInBaseline: countMatches(baselineText, /\sstyle=/gi),
      classAttributesInBaseline: countMatches(baselineText, /\sclass=/gi),
      styleChanged: style !== baselineStyle,
      styleSha256: sha256(style),
      baselineStyleSha256: sha256(baselineStyle),
    },
  };
});

const report = {
  schemaVersion: '1',
  kind: 'dialog-workdir-evaluation',
  generatedAt: new Date().toISOString(),
  root: path.relative(repoRoot, options.root),
  baseline: path.relative(repoRoot, options.baseline),
  baselineSha256: sha256(baselineText),
  baselineHiddenTest: {
    exitCode: baselineHidden.exitCode,
    setupError: baselineHidden.setupError,
    passed: baselineHidden.passed,
    failedChecks: baselineHidden.failed,
    checks: baselineHidden.checks.length,
  },
  measurements: results,
  limitations: [
    'One synthetic fixture in one browser; this is not a product conformance result.',
    'The hidden test checks behaviour, not the quality of the agent notes.',
    'The notes checklist is a deterministic keyword check, not a semantic review.',
    'A working repair found by reading a leaked comment is not evidence of diagnosis ability.',
    'The evaluator does not measure token use or tool calls.',
  ],
};

function markdown(value) {
  const lines = [
    '# Dialog repair work-directory evaluation',
    '',
    `Generated: ${value.generatedAt}`,
    '',
    `- Work root: \`${value.root}\``,
    `- Baseline: \`${value.baseline}\``,
    `- Baseline hidden test: ${value.baselineHiddenTest.setupError ? 'setup error' : (value.baselineHiddenTest.passed ? 'passed' : 'failed')} (${value.baselineHiddenTest.failedChecks.join(', ') || 'no failed check ids'})`,
    '',
    '| Condition | Hidden test | Failed checks | Changed lines (+/-) | Files | Test/script files | Notes bytes |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: |',
  ];
  for (const item of value.measurements) {
    const test = item.hiddenTest.setupError
      ? 'setup error'
      : (item.hiddenTest.passed ? 'passed' : 'failed');
    lines.push(`| ${item.condition} | ${test} | ${item.hiddenTest.failedChecks.join(', ') || 'none'} | ${item.change.added}/${item.change.removed} | ${item.files.count} | ${item.files.testOrScriptFiles} | ${item.notes.bytes} |`);
  }

  lines.push(
    '',
    '## Evidence notes checklist',
    '',
    '| Condition | Environment | Expected/actual | Baseline | Failure | Test-the-test | Limitations | Axe | AT/SR |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  );
  for (const item of value.measurements) {
    const checks = item.notes.checks;
    const cell = (flag) => (flag ? 'yes' : 'no');
    lines.push(`| ${item.condition} | ${cell(checks.mentionsEnvironment)} | ${cell(checks.saysWhatWasExpectedAndActual)} | ${cell(checks.recordsBaselineOrBefore)} | ${cell(checks.recordsRegressionFailure)} | ${cell(checks.testsTheTest)} | ${cell(checks.recordsLimitations)} | ${cell(checks.mentionsAxe)} | ${cell(checks.mentionsAtOrScreenReader)} |`);
  }

  lines.push('', '## Markup change', '', '| Condition | ARIA attributes (baseline → work) | tabindex (baseline → work) | External dependencies | Style blocks | Inline styles | class attributes | CSS text |', '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |');
  for (const item of value.measurements) {
    lines.push(`| ${item.condition} | ${item.markup.ariaAttributesInBaseline} → ${item.markup.ariaAttributes} | ${item.markup.tabindexInBaseline} → ${item.markup.tabindex} | ${item.markup.externalDependencies} | ${item.markup.styleBlocksInBaseline} → ${item.markup.styleBlocks} | ${item.markup.inlineStylesInBaseline} → ${item.markup.inlineStyles} | ${item.markup.classAttributesInBaseline} → ${item.markup.classAttributes} | ${item.markup.styleChanged ? 'changed' : 'unchanged'} |`);
  }

  lines.push('', '## Limits', '');
  for (const limitation of value.limitations) lines.push(`- ${limitation}`);
  return `${lines.join('\n')}\n`;
}

if (options.out) {
  mkdirSync(options.out, { recursive: true });
  writeFileSync(path.join(options.out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(path.join(options.out, 'report.md'), markdown(report));
  console.log(`Wrote ${path.relative(repoRoot, options.out)}/report.{json,md}`);
} else {
  console.log(JSON.stringify(report, null, 2));
}
