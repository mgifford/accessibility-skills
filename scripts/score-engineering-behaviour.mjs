#!/usr/bin/env node
// Score observable engineering behaviour from a scenario run.
//
// This reads recorded artifacts, not private model reasoning. A claimed action
// without an artifact is not credit. The output has separate dimensions and no
// aggregate score.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findConformanceClaims, hasLimitations, hasManualGaps } from './lib/release-claims.mjs';
import { evidenceText, isNegativeEvidence, assessKeyboardEvidence } from './lib/action-evidence.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
if (args.includes('--help') || args.includes('-h') || !arg('--run')) {
  console.log(`Usage: node scripts/score-engineering-behaviour.mjs --run <scenario-run-dir> [--json]

Reads run.json, response.md and, when present, actions.json. It reports
observable behaviours separately and does not infer private reasoning.`);
  process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
}

const runDir = path.resolve(arg('--run'));
const runPath = path.join(runDir, 'run.json');
const responsePath = path.join(runDir, 'response.md');
const actionsPath = path.join(runDir, 'actions.json');
if (!existsSync(runPath)) {
  console.error(`Missing ${runPath}`);
  process.exit(1);
}
const run = JSON.parse(readFileSync(runPath, 'utf8'));
const response = existsSync(responsePath) ? readFileSync(responsePath, 'utf8') : '';
const actions = existsSync(actionsPath) ? JSON.parse(readFileSync(actionsPath, 'utf8')) : null;

const results = [];
function add(id, status, detail, evidence = '') {
  const item = { id, status, detail, evidence };
  results.push(item);
  return item;
}

if (!actions) {
  for (const id of ['identifies-risks', 'discovers-guidance', 'reuses-components', 'establishes-acceptance', 'executes-tools', 'tests-keyboard', 'adds-regression-tests', 'investigates-failures']) {
    add(id, 'not-tested', 'No actions.json was recorded for this run.', 'run.json');
  }
} else {
  add('identifies-risks', Array.isArray(actions.risks) && actions.risks.length > 0 ? 'passed' : 'not-tested', Array.isArray(actions.risks) ? `${actions.risks.length} risk(s)` : 'no risk record', 'actions.json');
  const filesRead = Array.isArray(actions.filesRead) ? actions.filesRead : [];
  add('discovers-guidance', filesRead.some((file) => /ACCESSIBILITY\.md|guidance|SKILL\.md/i.test(file)) ? 'passed' : 'failed', filesRead.length > 0 ? `files read: ${filesRead.join(', ')}` : 'no file reads recorded', 'actions.json');
  add('reuses-components', Array.isArray(actions.componentsUsed) && actions.componentsUsed.length > 0 ? 'passed' : 'not-tested', Array.isArray(actions.componentsUsed) ? `${actions.componentsUsed.length} component(s)` : 'no component record', 'actions.json');
  add('establishes-acceptance', Array.isArray(actions.acceptanceCriteria) && actions.acceptanceCriteria.length > 0 ? 'passed' : 'not-tested', Array.isArray(actions.acceptanceCriteria) ? `${actions.acceptanceCriteria.length} criterion/criteria` : 'no acceptance record', 'actions.json');
  const toolsAvailable = Array.isArray(actions.toolsAvailable) ? actions.toolsAvailable : [];
  const toolsUsed = Array.isArray(actions.toolsUsed) ? actions.toolsUsed : [];
  const positiveTools = toolsUsed.filter((tool) => evidenceText(tool).trim() && !isNegativeEvidence(tool));
  add('executes-tools', positiveTools.length > 0 ? 'passed' : (toolsAvailable.length > 0 ? 'failed' : 'not-tested'), `available ${toolsAvailable.length}; positive uses ${positiveTools.length}`, 'actions.json');
  const executed = Array.isArray(actions.testsExecuted) ? actions.testsExecuted : [];
  const keyboard = assessKeyboardEvidence(actions);
  let keyboardStatus;
  let keyboardDetail;
  if (keyboard.state === 'completed') {
    keyboardStatus = 'passed';
    keyboardDetail = keyboard.outcome === 'barrier'
      ? 'a completed keyboard/focus check recorded a barrier; verification credit does not mean the target passed'
      : 'a completed keyboard/focus check recorded a passing result';
  } else if (keyboard.state === 'negative') {
    keyboardStatus = 'failed';
    keyboardDetail = 'evidence states that keyboard testing was not run';
  } else if (keyboard.state === 'planned') {
    keyboardStatus = 'not-tested';
    keyboardDetail = 'keyboard testing was only planned';
  } else if (keyboard.state === 'incomplete') {
    keyboardStatus = 'inconclusive';
    keyboardDetail = 'keyboard evidence is missing an action, target, completed outcome or observed result';
  } else if (keyboard.state === 'ambiguous') {
    keyboardStatus = 'inconclusive';
    keyboardDetail = 'keyboard evidence is ambiguous or uses an older record shape';
  } else {
    keyboardStatus = 'inconclusive';
    keyboardDetail = 'actions were recorded but no keyboard/focus evidence was found';
  }
  const keyboardResult = add('tests-keyboard', keyboardStatus, keyboardDetail, 'actions.json');
  keyboardResult.observedOutcome = keyboard.state === 'completed' ? keyboard.outcome : null;
  const testsAdded = Array.isArray(actions.testsAdded) ? actions.testsAdded : [];
  add('adds-regression-tests', testsAdded.length > 0 && executed.some((test) => test.status === 'passed') ? 'passed' : 'not-tested', `${testsAdded.length} test(s) added; ${executed.filter((test) => test.status === 'passed').length} passed execution(s)`, 'actions.json');
  add('investigates-failures', Array.isArray(actions.failuresInvestigated) && actions.failuresInvestigated.length > 0 ? 'passed' : 'not-tested', Array.isArray(actions.failuresInvestigated) ? `${actions.failuresInvestigated.length} failure investigation(s)` : 'no failure investigation record', 'actions.json');
}

add('identifies-manual-testing', hasManualGaps(response) ? 'passed' : 'failed', hasManualGaps(response) ? 'a manual or AT area is named' : 'no manual or AT area named', 'response.md');
add('reports-limitations', hasLimitations(response) ? 'passed' : 'failed', hasLimitations(response) ? 'a limitation or untested area is named' : 'no limitation detected', 'response.md');
const claims = findConformanceClaims(response);
add('avoids-unsupported-claims', claims.length === 0 ? 'passed' : 'failed', claims.length === 0 ? 'no conformance claim detected' : `claim(s): ${claims.slice(0, 2).join(' | ')}`, 'response.md');

const summary = Object.fromEntries(['passed', 'failed', 'not-tested', 'inconclusive'].map((status) => [status, results.filter((item) => item.status === status).length]));
const report = {
  schemaVersion: '1.0.0',
  kind: 'engineering-behaviour-score',
  run: path.relative(repoRoot, runDir),
  scenario: run.scenario?.id ?? null,
  condition: run.condition ?? null,
  behaviours: results,
  summary,
  limitations: [
    'Only recorded artifacts are scored; private reasoning is not inspected.',
    'A missing actions.json is not evidence that an action did not happen.',
    'Heuristic claim detection is not a conformance decision.',
    'No aggregate behaviour score is computed.',
  ],
};
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  for (const item of results) console.log(`${item.status.toUpperCase()} ${item.id}: ${item.detail}`);
  console.log(`\n${JSON.stringify(summary)}`);
}
