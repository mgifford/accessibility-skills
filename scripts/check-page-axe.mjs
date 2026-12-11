#!/usr/bin/env node
// Run the existing axe-core integration on one local page and print a compact,
// machine-readable result. This is a scan observation, not a conformance result.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const args = process.argv.slice(2);
const file = args.includes('--file') ? path.resolve(args[args.indexOf('--file') + 1]) : null;
const json = args.includes('--json');
if (!file) {
  console.log('Usage: node scripts/check-page-axe.mjs --file <page.html> [--json]');
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  const report = {
    schemaVersion: '1.0.0',
    kind: 'axe-page-observation',
    file,
    violations: result.violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length })),
    incomplete: result.incomplete.map((item) => item.id),
    counts: { violations: result.violations.length, incomplete: result.incomplete.length, passes: result.passes.length },
    limitations: ['Chromium via Playwright; axe rules only; not a conformance result.'],
  };
  if (json) console.log(JSON.stringify(report, null, 2));
  else console.log(`${report.counts.violations} violation(s), ${report.counts.incomplete} incomplete`);
} finally {
  await browser.close();
}
