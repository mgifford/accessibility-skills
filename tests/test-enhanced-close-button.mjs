#!/usr/bin/env node
// Rendered-implementation test for one enhanced component.
//
// This is intentionally narrow: it verifies the fixture in
// tests/fixtures/enhanced-close-button.html, which was written to use an
// enhanced target. It is not a universal release gate, does not evaluate every
// pointer target, and does not establish WCAG conformance. It exists to show
// the difference between describing an accessibility feature and measuring the
// rendered result.
//
// Run with: npm run test:rendered
// Requires a Chromium build: npx playwright install chromium

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtureUrl = `file://${path.join(repoRoot, 'tests', 'fixtures', 'enhanced-close-button.html')}`;

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

try {
  await page.goto(fixtureUrl);

  const closeButton = page.getByRole('button', { name: 'Close dialog' });
  await closeButton.waitFor({ state: 'visible' });
  check('exposes a native button named "Close dialog"', await closeButton.count() === 1);

  const bounds = await closeButton.boundingBox();
  check(
    'renders a target of at least 44 by 44 CSS pixels',
    Boolean(bounds) && bounds.width >= 44 && bounds.height >= 44,
    bounds ? `${bounds.width.toFixed(1)} x ${bounds.height.toFixed(1)}` : 'no bounding box',
  );

  const iconBounds = await page.locator('.icon-button svg').boundingBox();
  check(
    'keeps the icon at its designed 20px size',
    Boolean(iconBounds) && Math.abs(iconBounds.width - 20) < 0.5 && Math.abs(iconBounds.height - 20) < 0.5,
    iconBounds ? `${iconBounds.width.toFixed(1)} x ${iconBounds.height.toFixed(1)}` : 'no icon box',
  );

  await page.keyboard.press('Tab');
  const focusedName = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  check('is reachable by keyboard', focusedName === 'Close dialog');

  const focusStyle = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return {
      width: parseFloat(style.outlineWidth),
      styleName: style.outlineStyle,
      color: style.outlineColor,
    };
  });
  check(
    'draws a visible focus indicator of at least 3px',
    focusStyle.styleName !== 'none' && focusStyle.width >= 3,
    `${focusStyle.styleName} ${focusStyle.width}px`,
  );

  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Dialog closed');
  check('activates from the keyboard', true);

  await page.emulateMedia({ forcedColors: 'active' });
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const forcedStyle = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return { width: parseFloat(style.outlineWidth), styleName: style.outlineStyle };
  });
  check(
    'retains a focus outline in forced-colors mode',
    forcedStyle.styleName !== 'none' && forcedStyle.width > 0,
    `${forcedStyle.styleName} ${forcedStyle.width}px`,
  );

  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  check(
    'finds no baseline axe violations in the fixture',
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
  console.error(`\n${failed.length}/${checks.length} rendered checks failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} rendered checks passed.`);
console.log('Scope: one fixture, one browser, one component. This is not a conformance result.');
