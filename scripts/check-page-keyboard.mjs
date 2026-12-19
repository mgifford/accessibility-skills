#!/usr/bin/env node
// Observe keyboard and structure behaviour on one local page. This is evidence
// for the recorded checks, not a conformance result.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { parseAriaSnapshot } from './lib/review-evidence.mjs';

const args = process.argv.slice(2);
const file = args.includes('--file') ? path.resolve(args[args.indexOf('--file') + 1]) : null;
const json = args.includes('--json');
if (!file) {
  console.log('Usage: node scripts/check-page-keyboard.mjs --file <page.html> [--json]');
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
  const page = await context.newPage();
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });

  const headings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((node) => Number(node.tagName.slice(1))));
  const headingJump = headings.some((level, index) => index > 0 && level > headings[index - 1] + 1);

  const controls = page.locator('a[href], button, input, select, textarea, summary');
  const controlCount = await controls.count();
  const unnamed = [];
  for (let index = 0; index < controlCount; index += 1) {
    const control = controls.nth(index);
    if (!(await control.isVisible())) continue;
    let snapshot = '';
    try { snapshot = await control.ariaSnapshot(); } catch { snapshot = ''; }
    if (!parseAriaSnapshot(snapshot).name) unnamed.push(index);
  }

  const skip = page.locator('a[href^="#"]').filter({ hasText: /skip/i }).first();
  let skipLinkFocusMoved = false;
  let skipLinkTarget = null;
  if (await skip.count() > 0) {
    skipLinkTarget = await skip.getAttribute('href');
    await skip.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    skipLinkFocusMoved = await page.evaluate((selector) => {
      const target = document.querySelector(selector);
      if (!target) return false;
      const active = document.activeElement;
      return active === target || target.contains(active);
    }, skipLinkTarget);
  }

  const focusIndicators = [];
  for (let index = 0; index < Math.min(controlCount, 5); index += 1) {
    await controls.nth(index).focus();
    const visible = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return Number.parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none';
    });
    focusIndicators.push(visible);
  }

  const tabStops = [];
  await controls.first().focus().catch(() => {});
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName || 'none');
    tabStops.push(active);
  }

  const report = {
    schemaVersion: '1.0.0',
    kind: 'keyboard-page-observation',
    file,
    headings,
    headingJump,
    controls: controlCount,
    unnamedControls: unnamed.length,
    skipLink: { href: skipLinkTarget, focusMoved: skipLinkFocusMoved },
    focusIndicators: { sampled: focusIndicators.length, visible: focusIndicators.filter(Boolean).length },
    tabStops,
    limitations: [
      'Chromium only; no screen reader or assistive technology.',
      'A skip-link target that receives focus is not proof of correct reading order.',
      'Heading jumps are structural observations, not automatically WCAG failures.',
    ],
  };
  if (json) console.log(JSON.stringify(report, null, 2));
  else console.log(`${report.unnamedControls} unnamed control(s); skip-link focus moved: ${skipLinkFocusMoved}; heading jump: ${headingJump}`);
} finally {
  await browser.close();
}
