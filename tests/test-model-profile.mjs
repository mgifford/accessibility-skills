#!/usr/bin/env node
// Tests for the model capability profile builder.

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { validateProfile } from '../scripts/lib/engineering-evals.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('the builder aggregates statuses per capability and condition without a score', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'profile-'));
  try {
    const input = path.join(dir, 'runs.json');
    const output = path.join(dir, 'profile.json');
    writeFileSync(input, JSON.stringify({
      model: { id: 'example', version: '1', provider: 'test' },
      harness: { name: 'stub', version: '1' },
      methodologyVersion: '1.0.0',
      evaluatedAt: '2026-12-09',
      runs: [
        { scenario: 'theme-aware-website', condition: 'baseline', assertions: [{ requirementId: 'theme.contrast', status: 'failed' }, { requirementId: 'structure.landmarks', status: 'passed' }] },
        { scenario: 'theme-aware-website', condition: 'guided', assertions: [{ requirementId: 'theme.contrast', status: 'passed' }] },
        { scenario: 'dynamic-form', condition: 'baseline', assertions: [{ requirementId: 'theme.contrast', status: 'not-tested' }] },
      ],
    }));
    const result = spawnSync(process.execPath, ['scripts/build-model-profile.mjs', '--input', input, '--out', output], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    const profile = JSON.parse(readFileSync(output, 'utf8'));
    assert.deepEqual(validateProfile(profile), []);
    assert.equal(profile.score, undefined);
    const contrastBaseline = profile.capabilities.find((item) => item.id === 'theme.contrast' && item.condition === 'baseline');
    assert.equal(contrastBaseline.failed, 1);
    assert.equal(contrastBaseline.notTested, 1);
    assert.equal(contrastBaseline.scenarioCount, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
