#!/usr/bin/env node
// Browser regression test for the dialog focus fixture.
//
// This test is intentionally narrow: it checks one fixture in one browser. It is
// not a conformance result and does not test a screen reader.
//
// Exit codes:
//   0  every check passed
//   1  at least one check failed (assertion failure)
//   2  the test could not run (setup error)
//
// The mutation runner uses the exit code and the check ids to distinguish a test
// that detected the intended defect from one that failed for an unrelated
// reason.

import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const options = { fixture: path.join(repoRoot, 'tests', 'fixtures', 'dialog-focus.html'), json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--fixture') {
      options.fixture = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token.startsWith('--fixture=')) {
      options.fixture = path.resolve(token.slice('--fixture='.length));
    } else if (token === '--json') {
      options.json = true;
    }
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
const checks = [];

function record(id, group, label, pass, detail = '') {
  checks.push({ id, group, label, pass: Boolean(pass), detail: String(detail) });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto(pathToFileURL(options.fixture).href, { waitUntil: 'load' });

    const dialog = page.locator('#settings-dialog');
    const trigger = page.locator('#open-settings');
    const close = page.locator('#close-settings');

    async function open() {
      await trigger.focus();
      await page.keyboard.press('Enter');
      await dialog.waitFor({ state: 'visible' });
    }

    await open();
    record('open/keyboard-open', 'open', 'opens with the Enter key', await dialog.isVisible());
    record(
      'open/focus-moves-inside',
      'open',
      'moves focus inside the dialog',
      await page.evaluate(() => document.getElementById('settings-dialog').contains(document.activeElement)),
    );

    // A native modal dialog named by aria-labelledby exposes both role and name.
    record(
      'name/dialog-role',
      'name',
      'exposes a dialog named "Settings"',
      await page.getByRole('dialog', { name: 'Settings' }).count() === 1,
    );
    record(
      'name/close-button',
      'name',
      'exposes a button named "Close"',
      await page.getByRole('button', { name: 'Close' }).count() === 1,
    );

    // Modality: the background is inert and the dialog is in the top layer.
    record(
      'trap/modal-state',
      'trap',
      'opens as a modal dialog',
      await page.evaluate(() => document.getElementById('settings-dialog').matches(':modal')),
    );
    record(
      'trap/background-inert',
      'trap',
      'keeps the background trigger out of focus',
      await page.evaluate(() => {
        const background = document.getElementById('open-settings');
        background.focus();
        return document.activeElement !== background;
      }),
    );

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    record(
      'axe/no-violations',
      'axe',
      'axe-core reports no violation in scope',
      axe.violations.length === 0,
      axe.violations.map((violation) => violation.id).join(', '),
    );

    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' }).catch(() => {});
    record('escape/closes', 'focus', 'Escape closes the dialog', !(await dialog.isVisible()));
    record(
      'focus-restore-escape/returns',
      'focus',
      'Escape returns focus to the trigger',
      await page.evaluate(() => document.activeElement?.id === 'open-settings'),
      await page.evaluate(() => `${document.activeElement?.tagName}#${document.activeElement?.id}`),
    );

    await open();
    await close.click();
    await dialog.waitFor({ state: 'hidden' }).catch(() => {});
    record('button/closes', 'focus', 'the Close button closes the dialog', !(await dialog.isVisible()));
    record(
      'focus-restore-button/returns',
      'focus',
      'the Close button returns focus to the trigger',
      await page.evaluate(() => document.activeElement?.id === 'open-settings'),
      await page.evaluate(() => `${document.activeElement?.tagName}#${document.activeElement?.id}`),
    );

    record('page/no-script-errors', 'page', 'the page did not throw a script error', pageErrors.length === 0, pageErrors.join('; '));
  } finally {
    await browser.close();
  }

  const failed = checks.filter((check) => !check.pass);
  const report = {
    fixture: path.relative(repoRoot, options.fixture),
    browser: 'Chromium via Playwright',
    checks,
    failed: failed.map((check) => check.id),
    passed: failed.length === 0,
  };

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const check of checks) {
      console.log(`${check.pass ? 'PASS' : 'FAIL'} ${check.id}: ${check.label}${check.detail ? ` (${check.detail})` : ''}`);
    }
    console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  }

  process.exitCode = failed.length === 0 ? 0 : 1;
}

main().catch((error) => {
  const report = {
    fixture: path.relative(repoRoot, options.fixture),
    setupError: String(error?.stack ?? error?.message ?? error),
    checks,
    passed: false,
  };
  if (options.json) console.log(JSON.stringify(report, null, 2));
  else console.error(`SETUP ERROR: ${report.setupError}`);
  process.exitCode = 2;
});
