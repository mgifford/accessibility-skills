#!/usr/bin/env node
// Observe WCAG 2.5.8 target-size spacing for small pointer targets.
//
// A target smaller than 24x24 can still pass when a 24 CSS px diameter circle
// centred on it does not intersect another target or its circle. This is a
// geometric observation, not a conformance decision for every exception.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const file = args.includes('--file') ? path.resolve(args[args.indexOf('--file') + 1]) : null;
const json = args.includes('--json');
if (!file) {
  console.log('Usage: node scripts/check-target-spacing.mjs --file <page.html> [--json]');
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
  const page = await context.newPage();
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  const result = await page.evaluate(() => {
    const selectors = 'a[href], button, input:not([type="hidden"]), select, textarea, summary';
    const nodes = [...document.querySelectorAll(selectors)].filter((node) => node.getClientRects().length > 0);
    const boxes = nodes.map((node, index) => {
      const rect = node.getBoundingClientRect();
      return { index, x: rect.x, y: rect.y, width: rect.width, height: rect.height, tag: node.tagName.toLowerCase() };
    });
    const small = boxes.filter((box) => box.width < 24 || box.height < 24);
    const failures = [];
    for (const box of small) {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      for (const other of boxes) {
        if (other.index === box.index) continue;
        const nx = Math.max(other.x, Math.min(cx, other.x + other.width));
        const ny = Math.max(other.y, Math.min(cy, other.y + other.height));
        const distance = Math.hypot(cx - nx, cy - ny);
        if (distance < 12) {
          failures.push({ target: box.index, tag: box.tag, other: other.index, otherTag: other.tag, distance: Number(distance.toFixed(2)) });
          break;
        }
      }
    }
    return { targets: boxes.length, smallTargets: small.length, failures, pass: small.length === 0 || failures.length === 0 };
  });
  const report = {
    schemaVersion: '1.0.0',
    kind: 'target-spacing-observation',
    file,
    ...result,
    limitations: [
      'Chromium only; viewport 1024x900.',
      'A geometric passing result does not prove 2.5.8 for every state or zoom level.',
      'Inline links and targets whose boxes change on focus/hover are not separately evaluated.',
    ],
  };
  if (json) console.log(JSON.stringify(report, null, 2));
  else console.log(`${report.smallTargets} small target(s); spacing pass: ${report.pass}; failures: ${report.failures.length}`);
} finally {
  await browser.close();
}
