#!/usr/bin/env node
// Guidance invariants that protect the corrections made in the Beyond AA work.
//
// These are cheap structural checks, not accessibility tests. They catch the
// specific regressions that are easy to reintroduce: a wrong focus-criterion
// label, a dropped AAA criterion, an incomplete axe baseline tag list, or the
// return of the unconditional 44px claim in the touch-pointer description.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(relativePath) {
  return readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function walk(directory) {
  const results = [];
  for (const entry of readdirSync(path.join(ROOT, directory))) {
    const relative = path.join(directory, entry);
    const absolute = path.join(ROOT, relative);
    if (statSync(absolute).isDirectory()) {
      results.push(...walk(relative));
    } else if (entry.endsWith('.md')) {
      results.push(relative);
    }
  }
  return results;
}

const AAA_CRITERIA = [
  '1.2.6', '1.2.7', '1.2.8', '1.2.9',
  '1.3.6',
  '1.4.6', '1.4.7', '1.4.8', '1.4.9',
  '2.1.3',
  '2.2.3', '2.2.4', '2.2.5', '2.2.6',
  '2.3.2', '2.3.3',
  '2.4.8', '2.4.9', '2.4.10', '2.4.12', '2.4.13',
  '2.5.5', '2.5.6',
  '3.1.3', '3.1.4', '3.1.5', '3.1.6',
  '3.2.5',
  '3.3.5', '3.3.6', '3.3.9',
];

test('beyond-aa lists exactly the 31 WCAG 2.2 Level AAA criteria', () => {
  const skill = read('skills/beyond-aa/SKILL.md');
  const listed = [...skill.matchAll(/^\| (\d+\.\d+\.\d+)/gm)].map((match) => match[1]);
  assert.equal(listed.length, 31, `expected 31 criteria, found ${listed.length}`);
  assert.deepEqual([...listed].sort(), [...AAA_CRITERIA].sort());
});

test('no skill labels 2.4.11 as Focus Appearance or as AAA', () => {
  for (const file of walk('skills')) {
    const text = read(file);
    assert.doesNotMatch(text, /2\.4\.11\s+Focus Appearance/, `${file} mislabels 2.4.11`);
    assert.doesNotMatch(text, /Focus Appearance\s+\(AA\b/, `${file} labels Focus Appearance AA`);
    assert.doesNotMatch(text, /2\.4\.12\s+Focus Appearance/, `${file} mislabels 2.4.12`);
  }
});

test('axe baseline tag lists include wcag21a', () => {
  for (const file of walk('skills')) {
    const text = read(file);
    for (const match of text.matchAll(/\.withTags\(\[([^\]]+)\]\)/g)) {
      const tags = match[1];
      if (!tags.includes('wcag22aa')) continue;
      if (tags.includes('wcag2aaa')) continue;
      assert.ok(
        tags.includes('wcag21a'),
        `${file} has a WCAG 2.2 baseline tag list without wcag21a: ${tags}`,
      );
    }
  }
});

test('touch-pointer description keeps the target-size exceptions', () => {
  const skill = read('skills/touch-pointer/SKILL.md');
  const description = skill.split('---')[1];
  assert.match(description, /respecting the defined\s+exceptions/);
  assert.doesNotMatch(description, /smaller than 44/);
});

test('beyond-aa evaluation keeps positive and negative coverage', () => {
  const manifest = JSON.parse(read('evals/beyond-aa/evals.json'));
  assert.ok(manifest.evals.length >= 20, 'expected at least 20 Beyond AA cases');
  const withProhibited = manifest.evals.filter((item) => (item.prohibited_concepts ?? []).length > 0);
  assert.ok(withProhibited.length >= 10, 'expected at least 10 negative guardrails');
});
