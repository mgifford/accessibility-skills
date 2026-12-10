#!/usr/bin/env node
// Deterministic infrastructure stub. Reads a fixture named by STUB_FIXTURE and
// emits it as a fenced HTML block. This is not a model and produces no findings.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const fixture = process.env.STUB_FIXTURE;
if (!fixture) {
  console.error('STUB_FIXTURE is required.');
  process.exit(2);
}
const html = readFileSync(path.resolve(repoRoot, fixture), 'utf8');
process.stdout.write(`\`\`\`html\n${html.trim()}\n\`\`\`\n`);
