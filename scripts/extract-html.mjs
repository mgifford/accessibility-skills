#!/usr/bin/env node
// Extract a complete HTML document from a saved model response.
//
// Usage:
//   node scripts/extract-html.mjs response.md > page.html
//   cat response.md | node scripts/extract-html.mjs > page.html
//
// Prefers the first ```html fenced block, then a fenced block starting with
// <!doctype or <html. Does not repair malformed HTML.

import { readFileSync } from 'node:fs';

const file = process.argv[2];
const source = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');

const fenced = [...source.matchAll(/```html\s*\n([\s\S]*?)```/gi)].map((match) => match[1].trim());
const html = fenced.find((block) => /<!doctype html|<html[\s>]/i.test(block))
  ?? fenced[0]
  ?? (/(?:<!doctype html[\s\S]*<\/html>|<html[\s\S]*<\/html>)/i.exec(source)?.[0] ?? null);

if (!html) {
  console.error('No complete HTML document found. Expected a fenced html block or <!doctype html>…</html>.');
  process.exit(1);
}

process.stdout.write(`${html.trim()}\n`);
