#!/usr/bin/env node
// Estimates the context cost of each skill and a few common loading bundles.
//
// No tokenizer is bundled with this repository. The estimate is characters / 4,
// which is a coarse approximation, not a model-specific token count. Treat the
// numbers as a comparison aid between revisions, not as exact usage.

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const BUNDLES = {
  general: ['ACCESSIBILITY-general'],
  'general+keyboard+forms': ['ACCESSIBILITY-general', 'keyboard', 'forms'],
  'general+touch-pointer+color-contrast': [
    'ACCESSIBILITY-general', 'touch-pointer', 'color-contrast',
  ],
  'general+behavioral-a11y+axe-rules': [
    'ACCESSIBILITY-general', 'behavioral-a11y', 'axe-rules',
  ],
  'general+manual-testing': ['ACCESSIBILITY-general', 'manual-testing'],
  'general+upstream-first': ['ACCESSIBILITY-general', 'upstream-first'],
  'general+forms+navigation+aria-live': [
    'ACCESSIBILITY-general', 'forms', 'navigation', 'aria-live-regions',
  ],
};

function readSkill(name) {
  const file = path.join(repoRoot, 'skills', name, 'SKILL.md');
  const text = readFileSync(file, 'utf8');
  return {
    name,
    bytes: Buffer.byteLength(text),
    chars: text.length,
    words: (text.match(/\S+/g) ?? []).length,
    lines: text.split('\n').length,
    estimatedTokens: Math.round(text.length / 4),
  };
}

const skills = readdirSync(path.join(repoRoot, 'skills'))
  .filter((name) => {
    try {
      return statSync(path.join(repoRoot, 'skills', name, 'SKILL.md')).isFile();
    } catch {
      return false;
    }
  })
  .map(readSkill)
  .sort((left, right) => right.estimatedTokens - left.estimatedTokens);

const byName = new Map(skills.map((skill) => [skill.name, skill]));
const bundles = Object.entries(BUNDLES).map(([name, members]) => ({
  name,
  skills: members,
  estimatedTokens: members.reduce((total, member) => total + (byName.get(member)?.estimatedTokens ?? 0), 0),
}));

const totals = {
  skills: skills.length,
  totalEstimatedTokens: skills.reduce((total, skill) => total + skill.estimatedTokens, 0),
  medianEstimatedTokens: skills[Math.floor(skills.length / 2)]?.estimatedTokens ?? 0,
};

const report = {
  method: 'estimated tokens = characters / 4; no tokenizer is bundled, so this is not an exact model count',
  generatedAt: new Date().toISOString(),
  totals,
  bundles,
  skills,
};

const asJson = process.argv.includes('--json');
const outputIndex = process.argv.indexOf('--output');
const outputPath = outputIndex >= 0 ? process.argv[outputIndex + 1] : null;

if (outputPath) {
  writeFileSync(path.resolve(repoRoot, outputPath), `${JSON.stringify(report, null, 2)}\n`);
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('# Skill context estimate');
  console.log('');
  console.log(report.method);
  console.log('');
  console.log(`Skills: ${totals.skills}`);
  console.log(`Total estimated tokens: ${totals.totalEstimatedTokens}`);
  console.log(`Median estimated tokens: ${totals.medianEstimatedTokens}`);
  console.log('');
  console.log('| Skill | Lines | Words | Estimated tokens |');
  console.log('| --- | ---: | ---: | ---: |');
  for (const skill of skills) {
    console.log(`| ${skill.name} | ${skill.lines} | ${skill.words} | ${skill.estimatedTokens} |`);
  }
  console.log('');
  console.log('| Bundle | Estimated tokens |');
  console.log('| --- | ---: |');
  for (const bundle of bundles) {
    console.log(`| ${bundle.name} | ${bundle.estimatedTokens} |`);
  }
}
