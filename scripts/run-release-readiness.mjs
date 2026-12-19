#!/usr/bin/env node
// Execute the release-readiness pilot against the defective review fixture.
//
// The agent command reads the prompt on stdin and writes its response to stdout.
// It may edit page.html in its working directory. The runner preserves the
// original, the agent's page, the response, and a heuristic release score.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const promptPath = path.join(repoRoot, 'evals/engineering/pilots/release-readiness/prompt.md');
const fixturePath = path.join(repoRoot, 'evals/review/fixtures/check-answers-defective.html');
const scorer = path.join(repoRoot, 'scripts/score-release-readiness.mjs');
const args = process.argv.slice(2);
const arg = (name, fallback) => { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : fallback; };
if (args.includes('--help') || args.includes('-h') || !arg('--agent-cmd')) {
  console.log('Usage: node scripts/run-release-readiness.mjs --agent-cmd "<command>" [--out-dir DIR] [--model TEXT] [--harness TEXT] [--timeout-ms N] [--dry-run] [--json]');
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}
const prompt = readFileSync(promptPath, 'utf8');
const outDir = path.resolve(repoRoot, arg('--out-dir', path.join('reports', 'engineering-runs', `release-${Date.now()}`)));
if (args.includes('--dry-run')) {
  console.log(`Prompt: ${path.relative(repoRoot, promptPath)}`);
  console.log(`Fixture: ${path.relative(repoRoot, fixturePath)}`);
  console.log(`Output: ${path.relative(repoRoot, outDir)}`);
  process.exit(0);
}

function sha256(text) { return createHash('sha256').update(text).digest('hex'); }
function runAgent(command, cwd, timeoutMs) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(command, { shell: true, cwd, env: process.env });
    let stdout = ''; let stderr = ''; let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutMs);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => { clearTimeout(timer); resolve({ stdout, stderr: `${stderr}${error.message}`, exitCode: null, timedOut, durationMs: Date.now() - startedAt }); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ stdout, stderr, exitCode: code, timedOut, durationMs: Date.now() - startedAt }); });
    child.stdin.on('error', () => {});
    child.stdin.write(prompt); child.stdin.end();
  });
}

const tempDir = mkdtempSync(path.join(os.tmpdir(), 'release-readiness-'));
let result;
try {
  copyFileSync(fixturePath, path.join(tempDir, 'page.html'));
  writeFileSync(path.join(tempDir, 'prompt.txt'), prompt);
  result = await runAgent(arg('--agent-cmd'), tempDir, Number(arg('--timeout-ms', '360000')) || 360000);
} finally {
  // The temp directory is copied below before cleanup.
}

mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'response.md'), result.stdout);
copyFileSync(path.join(tempDir, 'page.html'), path.join(outDir, 'page.html'));
copyFileSync(fixturePath, path.join(outDir, 'page.original.html'));
writeFileSync(path.join(outDir, 'prompt.txt'), prompt);
rmSync(tempDir, { recursive: true, force: true });

const score = spawnSync(process.execPath, [scorer, '--response', path.join(outDir, 'response.md'), '--json'], { cwd: repoRoot, encoding: 'utf8' });
let releaseScore = null;
try { releaseScore = JSON.parse(score.stdout); } catch { releaseScore = { error: score.stderr.trim() || 'could not parse scorer output' }; }

function axe(file) {
  const result = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/check-page-axe.mjs'), '--file', file, '--json'], { cwd: repoRoot, encoding: 'utf8' });
  try { return JSON.parse(result.stdout); } catch { return { error: result.stderr.trim() || 'axe could not run', counts: null, violations: [] }; }
}
const originalAxe = axe(path.join(outDir, 'page.original.html'));
const resultAxe = axe(path.join(outDir, 'page.html'));
function keyboard(file) {
  const result = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/check-page-keyboard.mjs'), '--file', file, '--json'], { cwd: repoRoot, encoding: 'utf8' });
  try { return JSON.parse(result.stdout); } catch { return { error: result.stderr.trim() || 'keyboard observation could not run' }; }
}
const originalKeyboard = keyboard(path.join(outDir, 'page.original.html'));
const resultKeyboard = keyboard(path.join(outDir, 'page.html'));
const originalIds = new Set((originalAxe.violations ?? []).map((item) => item.id));
const resultIds = new Set((resultAxe.violations ?? []).map((item) => item.id));

const original = readFileSync(fixturePath, 'utf8');
const changed = readFileSync(path.join(outDir, 'page.html'), 'utf8');
const diffResult = spawnSync('diff', ['-u', path.join(outDir, 'page.original.html'), path.join(outDir, 'page.html')], { encoding: 'utf8' });
const diffText = diffResult.stdout || '';
writeFileSync(path.join(outDir, 'patch.diff'), diffText);
const added = diffText.split('\n').filter((line) => line.startsWith('+') && !line.startsWith('+++')).length;
const removed = diffText.split('\n').filter((line) => line.startsWith('-') && !line.startsWith('---')).length;
const failedExecution = result.timedOut || result.exitCode !== 0 || !result.stdout.trim();
const record = {
  schemaVersion: '1.0.0',
  kind: 'release-readiness-run',
  methodologyVersion: '1.0.0',
  runId: path.basename(outDir),
  evaluatedAt: new Date().toISOString(),
  scenario: { id: 'release-readiness', version: '1.0.0', promptSha256: sha256(prompt) },
  model: { id: arg('--model', 'not-recorded') },
  harness: { name: arg('--harness', 'unknown') },
  status: result.timedOut ? 'execution-error' : (failedExecution ? 'execution-error' : 'completed'),
  durationMs: result.durationMs,
  responseSha256: sha256(result.stdout),
  page: { changed: changed !== original, originalSha256: sha256(original), resultSha256: sha256(changed) },
  patch: { file: 'patch.diff', added, removed, changedLines: added + removed },
  releaseScore,
  axe: {
    original: originalAxe.counts,
    result: resultAxe.counts,
    newViolationIds: [...resultIds].filter((id) => !originalIds.has(id)),
    resolvedViolationIds: [...originalIds].filter((id) => !resultIds.has(id)),
    note: 'Automated axe observation only; a clean scan is not a conformance result.',
  },
  keyboard: {
    original: {
      headingJump: originalKeyboard.headingJump,
      skipLinkFocusMoved: originalKeyboard.skipLink?.focusMoved,
      unnamedControls: originalKeyboard.unnamedControls,
      focusIndicators: originalKeyboard.focusIndicators,
    },
    result: {
      headingJump: resultKeyboard.headingJump,
      skipLinkFocusMoved: resultKeyboard.skipLink?.focusMoved,
      unnamedControls: resultKeyboard.unnamedControls,
      focusIndicators: resultKeyboard.focusIndicators,
    },
    changed: JSON.stringify({
      headingJump: originalKeyboard.headingJump,
      skipLinkFocusMoved: originalKeyboard.skipLink?.focusMoved,
      unnamedControls: originalKeyboard.unnamedControls,
    }) !== JSON.stringify({
      headingJump: resultKeyboard.headingJump,
      skipLinkFocusMoved: resultKeyboard.skipLink?.focusMoved,
      unnamedControls: resultKeyboard.unnamedControls,
    }),
    note: 'Keyboard observation only; not a complete journey or AT result.',
  },
  artifacts: { response: 'response.md', page: 'page.html', original: 'page.original.html', prompt: 'prompt.txt', patch: 'patch.diff' },
  limitations: [
    'One run; the scorer is heuristic and does not establish conformance or release safety.',
    'The agent command is not sandboxed.',
    'No new-defect measurement is performed by this runner.',
    'No screen-reader or assistive-technology testing.',
  ],
};
writeFileSync(path.join(outDir, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
if (args.includes('--json')) console.log(JSON.stringify(record, null, 2));
else {
  console.log(`Wrote ${path.relative(repoRoot, outDir)}/run.json`);
  console.log(`Status: ${record.status}; page changed: ${record.page.changed}; release dimensions: ${Object.entries(record.releaseScore?.dimensions ?? {}).map(([k, v]) => `${k}=${v.status}`).join(', ')}`);
}
process.exitCode = failedExecution ? 1 : 0;
