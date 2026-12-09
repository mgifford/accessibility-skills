#!/usr/bin/env node
// Rendered page-level evaluation checks.
//
// This does not generate anything. It evaluates a complete HTML response (a
// reference fixture or a saved model output) with Playwright and axe-core.
// The prompt and response live under evals/page-level/.
//
// Run: node tests/test-page-evals.mjs
// Optional: --response <file> --case <id>

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(repoRoot, 'evals/page-level/manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const args = process.argv.slice(2);
const responseIndex = args.indexOf('--response');
const caseIndex = args.indexOf('--case');
const overrideResponse = responseIndex >= 0 ? args[responseIndex + 1] : null;
const onlyCase = caseIndex >= 0 ? args[caseIndex + 1] : null;

const checks = [];
function check(label, pass, detail = '') {
  checks.push({ label, pass: Boolean(pass), detail });
}

const browser = await chromium.launch();
const context = await browser.newContext();

try {
  for (const testCase of manifest.cases) {
    if (onlyCase && testCase.id !== onlyCase) continue;

    const responsePath = overrideResponse
      ? path.resolve(repoRoot, overrideResponse)
      : path.join(repoRoot, 'evals/page-level', testCase.response);
    const page = await context.newPage();
    await page.goto(pathToFileURL(responsePath).href);

    const prefix = `${testCase.id}: `;
    for (const item of testCase.checks ?? []) {
      try {
        if (item.type === 'selector') {
          const count = await page.locator(item.selector).count();
          const pass = item.minCount ? count >= item.minCount : count === (item.count ?? 1);
          check(`${prefix}${item.selector} count`, pass, `${count}`);
        } else if (item.type === 'skip-target') {
          const href = await page.locator(item.selector).getAttribute('href');
          const target = href?.startsWith('#') ? await page.locator(href).count() : 0;
          check(`${prefix}${item.selector} targets an element`, Boolean(href?.startsWith('#') && target > 0), String(href));
        } else if (item.type === 'text') {
          const count = await page.locator(item.selector).count();
          if (count === 0) {
            check(`${prefix}${item.selector} contains ${JSON.stringify(item.contains)}`, false, 'selector missing');
          } else {
            const text = await page.locator(item.selector).innerText();
            check(`${prefix}${item.selector} contains ${JSON.stringify(item.contains)}`, text.toLowerCase().includes(item.contains.toLowerCase()));
          }
        } else if (item.type === 'attribute') {
          const count = await page.locator(item.selector).count();
          if (count === 0) {
            check(`${prefix}${item.selector}[${item.name}]`, false, 'selector missing');
          } else {
            const value = await page.locator(item.selector).getAttribute(item.name);
            check(`${prefix}${item.selector}[${item.name}]`, value === item.equals, String(value));
          }
        } else if (item.type === 'min-size') {
          const count = await page.locator(item.selector).count();
          if (count === 0) {
            check(`${prefix}${item.selector} target size`, false, 'selector missing');
          } else {
            const box = await page.locator(item.selector).first().boundingBox();
            check(
              `${prefix}${item.selector} target size`,
              Boolean(box) && box.width >= item.width && box.height >= item.height,
              box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'missing',
            );
          }
        } else if (item.type === 'min-size-role') {
          let target = null;
          for (const role of item.roles ?? ['link', 'button']) {
            const locator = page.getByRole(role, { name: new RegExp(item.name, 'i') });
            if (await locator.count() > 0) { target = locator.first(); break; }
          }
          if (!target) {
            check(`${prefix}${item.name} action`, false, 'role/name missing');
          } else {
            const box = await target.boundingBox();
            check(
              `${prefix}${item.name} target size`,
              Boolean(box) && box.width >= item.width && box.height >= item.height,
              box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'missing',
            );
          }
        }
      } catch (error) {
        check(`${prefix}${item.type} check`, false, String(error.message ?? error).split('\n')[0]);
      }
    }

    const tags = testCase.axe?.tags ?? ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
    const lightAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
    check(
      `${prefix}axe light`,
      lightAxe.violations.length === 0,
      lightAxe.violations.map((v) => v.id).join(', '),
    );

    if (testCase.darkMode) {
      const lightBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await page.emulateMedia({ colorScheme: 'dark' });
      const darkBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      check(`${prefix}dark surface differs`, lightBackground !== darkBackground, `${lightBackground} -> ${darkBackground}`);
      const darkAxe = await new AxeBuilder({ page }).withTags(tags).analyze();
      check(
        `${prefix}axe dark`,
        darkAxe.violations.length === 0,
        darkAxe.violations.map((v) => v.id).join(', '),
      );
    }

    if (testCase.forcedColors) {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
      const forced = await page.evaluate((selector) => {
        const panel = selector ? document.querySelector(selector) : null;
        const style = panel ? getComputedStyle(panel) : null;
        return {
          borderStyle: style?.borderLeftStyle ?? style?.borderTopStyle ?? 'none',
          text: document.body.innerText,
        };
      }, testCase.forcedColorsSelector ?? null);
      if (testCase.forcedColorsSelector) {
        check(`${prefix}forced-colours boundary`, forced.borderStyle !== 'none', forced.borderStyle);
      }
      check(`${prefix}forced-colours text remains`, forced.text.includes(testCase.forcedColorsText ?? 'Sighting recorded'));
    }

    if (testCase.reflowAt) {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'none' });
      await page.setViewportSize({ width: testCase.reflowAt, height: 800 });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      check(
        `${prefix}reflow at ${testCase.reflowAt}px`,
        overflow.scrollWidth <= overflow.clientWidth + 1,
        `${overflow.scrollWidth}/${overflow.clientWidth}`,
      );
    }

    await page.close();
  }
} finally {
  await browser.close();
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} page-level checks failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} page-level checks passed.`);
console.log('Scope: rendered reference fixtures in Chromium. Not a conformance result.');
