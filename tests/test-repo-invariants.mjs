#!/usr/bin/env node

// Repo-level invariants that keep the cross-repository model honest:
// one canonical registry, complete skill mappings, real vocabulary consumers,
// and no network dependency in the sync engine.

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const CANONICAL_REGISTRY = 'https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/TRUSTED_SOURCES.yaml';

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

function read(path) {
  return readFileSync(join(ROOT, path), 'utf8');
}

test('does not keep a second trusted-source registry', () => {
  assert.equal(existsSync(join(ROOT, 'TRUSTED_SOURCES.yaml')), false);
  assert.equal(existsSync(join(ROOT, 'examples', 'TRUSTED_SOURCES.yaml')), false);
});

test('documentation points to the canonical registry', () => {
  for (const path of ['README.md', 'AGENTS.md', 'skills/ACCESSIBILITY-general/SKILL.md']) {
    assert.match(read(path), new RegExp(CANONICAL_REGISTRY.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${path} does not link the canonical registry`);
  }
});

test('every skill has SYNC metadata with a source or a documented mode', () => {
  const skillsDir = join(ROOT, 'skills');
  const skills = readdirSync(skillsDir).filter((name) => statSync(join(skillsDir, name)).isDirectory());
  for (const skill of skills) {
    const skillFile = join(skillsDir, skill, 'SKILL.md');
    if (!existsSync(skillFile)) continue;
    const syncFile = join(skillsDir, skill, 'SYNC.md');
    assert.ok(existsSync(syncFile), `${skill} has no SYNC.md`);
    const sync = readFileSync(syncFile, 'utf8');
    const hasSource = /^canonical_source:/m.test(sync);
    const mode = sync.match(/^sync_mode:\s*(\S+)/m)?.[1];
    assert.ok(hasSource || mode === 'external' || mode === 'not-applicable', `${skill} has neither canonical_source nor a documented sync_mode`);
    if (mode === 'external') {
      assert.match(sync, /^external_url:/m, `${skill} external mode needs external_url`);
      assert.match(sync, /^review_after:\s*["']?\d{4}-\d{2}-\d{2}/m, `${skill} external mode needs review_after`);
    }
    if (mode === 'not-applicable') {
      assert.match(sync, /^not_applicable_reason:/m, `${skill} not-applicable mode needs a reason`);
    }
  }
});

test('shared vocabulary consumer paths exist', () => {
  const vocab = read('VOCABULARY_SYNC.md');
  const sourceRows = vocab.split('\n').filter((line) => line.startsWith('| `examples/'));
  assert.ok(sourceRows.length > 0, 'no vocabulary consumer rows found');
  for (const row of sourceRows) {
    const columns = row.split('|');
    const consumers = columns[3] || '';
    const paths = [...consumers.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
    assert.ok(paths.length > 0, `no consumers parsed from row: ${row}`);
    for (const path of paths) {
      assert.ok(existsSync(join(ROOT, path)), `missing vocabulary consumer: ${path}`);
    }
  }
});

test('sync engine has no network dependency', () => {
  const engine = read('scripts/sync-check.sh');
  assert.doesNotMatch(engine, /\b(curl|wget)\b/);
  assert.doesNotMatch(engine, /raw\.githubusercontent\.com/);
  assert.doesNotMatch(engine, /\bcp\s+.*examples\//, 'engine must not tell maintainers to copy the canonical guide');
});

test('README installs skills from this repository', () => {
  const readme = read('README.md');
  assert.doesNotMatch(readme, /ACCESSIBILITY\.md\/raw\/main\/skills/);
  assert.doesNotMatch(readme, /raw\/main\/skills\/[\w-]+\.skill/, 'README must not link to archives that are not published');
  assert.match(readme, /npx skills add mgifford\/accessibility-skills/);
});


test('local workflow documentation and prompt exist', () => {
  for (const path of ['docs/SYNC_WORKFLOW.md', 'prompts/UPDATE_SKILL_FROM_CANONICAL.md', 'sync.config.example.yaml']) {
    assert.ok(existsSync(join(ROOT, path)), `${path} is missing`);
  }
  const workflow = read('docs/SYNC_WORKFLOW.md');
  for (const command of ['sync:status', 'sync:diff', 'sync:review', 'sync:validate', 'sync:report']) {
    assert.match(workflow, new RegExp(command), `${command} is not documented`);
  }
});

test('local CLI stays deterministic and repository-local', () => {
  const cli = read('scripts/sync.mjs');
  assert.doesNotMatch(cli, /\b(curl|wget)\b/);
  assert.doesNotMatch(cli, /fetch\(/);
  assert.match(cli, /sync-check\.sh/);
  assert.match(cli, /--canonical/);
  assert.match(cli, /--skills/);
});

test('sync workflow uses the shared engine, full history, and deduplication', () => {
  const workflow = read('.github/workflows/skill-sync-check.yml');
  assert.match(workflow, /scripts\/sync-check\.sh/);
  assert.equal((workflow.match(/fetch-depth: 0/g) || []).length >= 2, true, 'both checkouts need full history');
  assert.match(workflow, /upsert-issue\.js/);
  assert.doesNotMatch(workflow, /raw\.githubusercontent\.com/);
  assert.match(workflow, /concurrency:/);
});

test('representative skills have meaningful eval guardrails', () => {
  for (const skill of ['forms', 'keyboard', 'charts-graphs', 'bug-reporting', 'user-personalization']) {
    const manifestPath = join(ROOT, 'evals', skill, 'evals.json');
    assert.ok(existsSync(manifestPath), `${skill} has no eval manifest`);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    assert.equal(manifest.skill_file, `skills/${skill}/SKILL.md`);
    assert.ok(manifest.evals.length > 0, `${skill} has no eval cases`);
    const hasGuardrail = manifest.evals.some((evalCase) =>
      Array.isArray(evalCase.prohibited_concepts) && evalCase.prohibited_concepts.length > 0
      || Array.isArray(evalCase.must_not_contain) && evalCase.must_not_contain.length > 0
    );
    assert.ok(hasGuardrail, `${skill} has no negative/guardrail assertion`);
  }
});

test('CI runs the new deterministic checks', () => {
  const ci = read('.github/workflows/ci.yml');
  for (const script of ['test:sync', 'test:sync-cli', 'test:issues', 'test:invariants', 'test:review-scorer', 'test:adjudication', 'test:planted']) {
    assert.match(ci, new RegExp(script.replace(':', '\\:')), `CI does not run ${script}`);
  }
});

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`✗ ${name}`);
    console.log(String(error.message || error).split('\n').map((line) => `    ${line}`).join('\n'));
  }
}

console.log(`\n${tests.length - failed}/${tests.length} repo-invariant tests passed`);
process.exit(failed === 0 ? 0 : 1);
