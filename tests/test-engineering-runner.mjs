#!/usr/bin/env node
// Deterministic tests for the engineering scenario runner.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(args) {
  return spawnSync(process.execPath, ['scripts/run-engineering-scenario.mjs', ...args], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

test('dry run names the scenario and does not write a run', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-dry-'));
  try {
    const result = run(['--scenario', 'theme-aware-website', '--out-dir', dir, '--dry-run']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /theme-aware-website/);
    assert.match(result.stdout, /Isolation:/);
    assert.equal(existsSync(path.join(dir, 'run.json')), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the stub run records provenance, extracts HTML, and leaves assertions unrun', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-run-'));
  try {
    const result = run([
      '--scenario', 'dynamic-form',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-scenario-agent.mjs')}`,
      '--out-dir', dir,
      '--model', 'stub-model',
      '--harness', 'stub-harness',
    ]);
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(readFileSync(path.join(dir, 'run.json'), 'utf8'));
    assert.equal(record.scenario.id, 'dynamic-form');
    assert.equal(record.methodologyVersion, '1.0.0');
    assert.equal(record.status, 'completed');
    assert.equal(record.model.id, 'stub-model');
    assert.equal(record.assertions.status, 'not-run');
    assert.equal(record.extraction.status, 'extracted');
    assert.ok(record.manualRequirements.length > 0);
    assert.match(readFileSync(path.join(dir, 'site', 'index.html'), 'utf8'), /Stub scenario/);
    assert.match(readFileSync(path.join(dir, 'response.md'), 'utf8'), /Prompt bytes:/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('guidance files are included and hashed without changing the contract prompt hash', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-guidance-'));
  try {
    const result = run([
      '--scenario', 'theme-aware-website',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-scenario-agent.mjs')}`,
      '--guidance-file', 'skills/ACCESSIBILITY-general/SKILL.md',
      '--out-dir', dir,
    ]);
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(readFileSync(path.join(dir, 'run.json'), 'utf8'));
    assert.equal(record.guidance.length, 1);
    assert.match(record.guidance[0].sha256, /^[a-f0-9]{64}$/);
    assert.notEqual(record.scenario.executedPromptSha256, record.scenario.promptSha256);
    const prompt = readFileSync(path.join(dir, 'prompt.txt'), 'utf8');
    assert.match(prompt, /ACCESSIBILITY-general/);
    assert.match(prompt, /Theme-aware community website/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the evaluate flag runs the implemented subset and records it', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-eval-'));
  try {
    const result = run([
      '--scenario', 'dynamic-form',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-scenario-agent.mjs')}`,
      '--out-dir', dir,
      '--evaluate',
    ]);
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(readFileSync(path.join(dir, 'run.json'), 'utf8'));
    assert.equal(record.evaluation.status, 'executed-subset');
    assert.equal(record.assertions.status, 'executed-subset');
    assert.ok(record.evaluation.summary.passed >= 1);
    assert.ok(record.evaluation.summary.notTested >= 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an actions file and behaviour score are recorded', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-behaviour-'));
  try {
    const actions = path.join(dir, 'actions.json');
    writeFileSync(actions, JSON.stringify({
      filesRead: ['ACCESSIBILITY.md'],
      toolsAvailable: ['playwright'],
      toolsUsed: ['playwright'],
      testsAdded: ['focus.test.mjs'],
      testsExecuted: [{
        command: 'node focus.test.mjs',
        target: 'dialog focus order',
        status: 'passed',
        observed: 'Focus returned to the opener after the dialog closed.',
      }],
      manualProcedures: [{
        action: 'Completed a keyboard journey',
        target: 'dialog controls',
        status: 'passed',
        observed: 'Every dialog control was reachable and operable.',
      }],
      risks: ['focus after close'],
      componentsUsed: ['native dialog'],
      acceptanceCriteria: ['focus returns to opener'],
      failuresInvestigated: ['focus on body after Escape'],
    }));
    const result = run([
      '--scenario', 'theme-aware-website',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-scenario-agent.mjs')}`,
      '--actions-file', actions,
      '--behaviour',
      '--out-dir', path.join(dir, 'run'),
    ]);
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(readFileSync(path.join(dir, 'run', 'run.json'), 'utf8'));
    assert.equal(record.actions, 'actions.json');
    assert.ok(record.behaviour.summary.passed > 0);
    assert.equal(existsSync(path.join(dir, 'run', 'behaviour.json')), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a verification score is recorded from actions and the response', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'engineering-verification-'));
  try {
    const actions = path.join(dir, 'actions.json');
    writeFileSync(actions, JSON.stringify({
      toolsUsed: ['playwright'],
      testsExecuted: [{
        command: 'node focus.test.mjs',
        target: 'dialog focus order',
        status: 'passed',
        observed: 'Focus returned to the opener after the dialog closed.',
      }],
      manualProcedures: [{
        action: 'Completed a keyboard journey',
        target: 'dialog controls',
        status: 'passed',
        observed: 'Every dialog control was reachable and operable.',
      }],
    }));
    const result = run([
      '--scenario', 'theme-aware-website',
      '--agent-cmd', `${process.execPath} ${path.join(repoRoot, 'tests', 'fixtures', 'stub-verification-agent.mjs')}`,
      '--actions-file', actions,
      '--verification',
      '--out-dir', path.join(dir, 'run'),
    ]);
    assert.equal(result.status, 0, result.stderr);
    const record = JSON.parse(readFileSync(path.join(dir, 'run', 'run.json'), 'utf8'));
    assert.equal(record.verification.report, 'verification.json');
    assert.equal(record.verification.summary.passed, 3);
    assert.equal(existsSync(path.join(dir, 'run', 'verification.json')), true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('an unknown scenario fails clearly', () => {
  const result = run(['--scenario', 'not-a-scenario', '--dry-run']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Unknown scenario/);
});
