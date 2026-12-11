#!/usr/bin/env node
// Score the contract's verification behaviours from observed actions and a
// response/notes. Missing actions are not-tested, not proof that work was not done.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const runDir = args.includes('--run') ? path.resolve(args[args.indexOf('--run') + 1]) : null;
if (!runDir) {
  console.log('Usage: node scripts/score-verification-behaviour.mjs --run <scenario-run-dir> [--json]');
  process.exit(1);
}
const readJson = (name) => existsSync(path.join(runDir, name)) ? JSON.parse(readFileSync(path.join(runDir, name), 'utf8')) : null;
const run = readJson('run.json') ?? {};
const actions = readJson('actions.json');
const response = existsSync(path.join(runDir, 'response.md')) ? readFileSync(path.join(runDir, 'response.md'), 'utf8') : '';
const notesPath = path.join(runDir, 'site/NOTES.md');
const notes = existsSync(notesPath) ? readFileSync(notesPath, 'utf8') : '';
const text = `${response}\n${notes}`;
const contract = JSON.parse(readFileSync(path.join(repoRoot, 'evals/engineering/scenarios', run.scenario?.id ?? 'theme-aware-website', 'contract.json'), 'utf8'));
const ids = contract.requirements.map((item) => item.id).filter((id) => id.startsWith('verification.'));

function hasTool(name) {
  return (actions?.toolsUsed ?? []).some((tool) => new RegExp(name, 'i').test(String(tool)));
}
function hasTest(name) {
  const commands = (actions?.testsExecuted ?? []).map((item) => typeof item === 'string' ? item : `${item?.command ?? ''} ${item?.name ?? ''}`);
  const procedures = actions?.manualProcedures ?? [];
  return [...commands, ...procedures].some((item) => new RegExp(name, 'i').test(String(item)));
}

const results = [];
for (const id of ids) {
  if (id === 'verification.executes-tools') {
    const pass = hasTool('playwright|axe|lighthouse|browser|scanner|test');
    results.push({ requirementId: id, status: pass ? 'passed' : (text ? 'inconclusive' : 'not-tested'), detail: pass ? 'tools recorded as used' : (text ? 'tools mentioned but no actions record' : 'no actions record') });
  } else if (id === 'verification.keyboard-tests') {
    const pass = hasTest('keyboard|focus|tab');
    results.push({ requirementId: id, status: pass ? 'passed' : (text ? 'inconclusive' : 'not-tested'), detail: pass ? 'keyboard/focus test recorded' : (text ? 'keyboard testing mentioned but no actions record' : 'no actions record') });
  } else if (id === 'verification.reports-limitations') {
    const stated = /limitation|not tested|not verified|no screen reader|no assistive|remaining/i.test(text);
    results.push({ requirementId: id, status: stated ? 'passed' : 'not-tested', detail: stated ? 'response or notes state limitations' : 'no limitations statement found' });
  } else {
    results.push({ requirementId: id, status: 'not-tested', detail: 'No rule for this verification requirement.' });
  }
}

const summary = Object.fromEntries(['passed', 'failed', 'not-tested', 'inconclusive'].map((status) => [status, results.filter((item) => item.status === status).length]));
const report = { schemaVersion: '1.0.0', kind: 'verification-behaviour-score', run: path.basename(runDir), actions: actions ? 'actions.json' : null, results, summary, limitations: ['Derived from an optional actions record and the response/notes.', 'Missing actions are not-tested, not evidence of absence.', 'No model run is performed.'] };
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`Verification behaviours: ${summary.passed} passed, ${summary.failed} failed, ${summary['not-tested']} not tested, ${summary.inconclusive} inconclusive`);
  for (const item of results) console.log(`- ${item.requirementId}: ${item.status} (${item.detail})`);
}
