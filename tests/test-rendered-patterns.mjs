#!/usr/bin/env node
// Rendered-implementation checks for three additional patterns:
// enhanced palette contrast, focus geometry under sticky content, and form
// error recovery.
//
// Scope limits:
// - The palette fixture is authored to meet the enhanced ratios; the AA-only
//   pair exists to prove the measurement distinguishes 4.5:1 from 7:1.
// - The focus fixture measures geometry only. It does not measure indicator
//   contrast, prove 2.4.13, or evaluate a complete page.
// - The form fixture exercises one small flow. It does not establish 3.3.6,
//   3.3.9, or conformance.
//
// Run with: npm run test:rendered
// Requires a Chromium build: npx playwright install chromium

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixture = (name) => `file://${path.join(repoRoot, 'tests', 'fixtures', name)}`;

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

const browser = await chromium.launch();
const context = await browser.newContext();

try {
  // ---------------------------------------------------------------- palette
  const palettePage = await context.newPage();
  await palettePage.goto(fixture('palette-contrast.html'));

  const pairs = await palettePage.evaluate(() => {
    const parse = (value) => value.match(/[\d.]+/g).map(Number);
    const luminance = ([r, g, b]) => {
      const channel = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    return [...document.querySelectorAll('[data-contrast]')].map((element) => {
      const style = getComputedStyle(element);
      const fg = parse(style.color);
      const bg = parse(style.backgroundColor);
      const l1 = luminance(fg);
      const l2 = luminance(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      return {
        theme: element.dataset.theme,
        type: element.dataset.contrast,
        expect: element.dataset.expect ?? 'enhanced',
        ratio,
      };
    });
  });

  for (const pair of pairs.filter((item) => item.expect === 'enhanced')) {
    const minimum = pair.type === 'normal' ? 7 : 4.5;
    check(
      `${pair.theme} ${pair.type} text reaches ${minimum}:1`,
      pair.ratio >= minimum,
      `${pair.ratio.toFixed(2)}:1`,
    );
  }

  const aaOnly = pairs.find((item) => item.expect === 'aa-only');
  check(
    'detects an AA-only pair without calling it enhanced',
    Boolean(aaOnly) && aaOnly.ratio >= 4.5 && aaOnly.ratio < 7,
    aaOnly ? `${aaOnly.ratio.toFixed(2)}:1` : 'pair missing',
  );

  // ------------------------------------------------------------------ focus
  const focusPage = await context.newPage();
  await focusPage.goto(fixture('focus-geometry.html'));

  const geometry = await focusPage.evaluate(() => {
    const header = document.querySelector('.sticky-header').getBoundingClientRect();
    const measure = (id) => {
      const element = document.getElementById(id);
      element.focus();
      const rect = element.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(rect.bottom, header.bottom) - Math.max(rect.top, header.top));
      const visible = Math.max(0, rect.bottom - Math.max(rect.top, header.bottom));
      return { overlap, visible, height: rect.height };
    };
    return {
      fully: measure('fully-hidden'),
      partly: measure('partly-hidden'),
      clear: measure('clear'),
    };
  });

  check(
    'detects a fully obscured focused link (2.4.11 failure)',
    geometry.fully.overlap > 0 && geometry.fully.visible === 0,
    `overlap ${geometry.fully.overlap}px, visible ${geometry.fully.visible}px`,
  );
  check(
    'distinguishes partial obscuration from full hiding (2.4.12)',
    geometry.partly.overlap > 0 && geometry.partly.visible > 0,
    `overlap ${geometry.partly.overlap}px, visible ${geometry.partly.visible}px`,
  );
  check(
    'reports no overlap for a clear focused link',
    geometry.clear.overlap === 0,
    `overlap ${geometry.clear.overlap}px`,
  );

  // ------------------------------------------------------------------- form
  const formPage = await context.newPage();
  await formPage.goto(fixture('form-recovery.html'));

  await formPage.getByRole('button', { name: 'Save details' }).click();

  check(
    'identifies the invalid field with an associated error',
    (await formPage.locator('#email').getAttribute('aria-invalid')) === 'true'
      && (await formPage.locator('#email-error').textContent()).includes('@'),
  );
  check(
    'moves focus to the invalid field',
    await formPage.evaluate(() => document.activeElement?.id === 'email'),
  );
  check(
    'preserves already entered values after the error',
    (await formPage.locator('#name').inputValue()) === 'Ada',
  );

  await formPage.locator('#email').fill('ada@example.com');
  await formPage.getByRole('button', { name: 'Save details' }).click();
  await formPage.waitForFunction(() => document.getElementById('status')?.textContent === 'Details saved.');

  check('completes after correction', true);
  check(
    'clears the previous error after correction',
    (await formPage.locator('#email-error').textContent()).trim() === '',
  );

  const axe = await new AxeBuilder({ page: formPage })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  check(
    'finds no baseline axe violations in the form fixture',
    axe.violations.length === 0,
    axe.violations.map((violation) => violation.id).join(', '),
  );
} finally {
  await browser.close();
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} rendered pattern checks failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} rendered pattern checks passed.`);
console.log('Scope: three fixtures, one browser. Geometry and contrast are evidence, not conformance.');
