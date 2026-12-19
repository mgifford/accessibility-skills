#!/usr/bin/env node
// Evaluate a generated theme-aware website against a subset of its contract.
//
// This is a narrow browser evaluator, not a conformance tool and not a model
// result. It executes the checks it implements and returns `not-tested` for the
// rest. It never produces an aggregate score.

import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { parseAriaSnapshot } from './lib/review-evidence.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const options = { site: null, out: null, json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--site') {
      options.site = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token === '--out') {
      options.out = path.resolve(argv[index + 1]);
      index += 1;
    } else if (token === '--json') {
      options.json = true;
    } else if (token === '--help' || token === '-h') {
      options.help = true;
    }
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
if (options.help || !options.site) {
  console.log('Usage: node scripts/evaluate-engineering-site.mjs --site <dir|index.html> [--out DIR] [--json]');
  process.exit(options.help ? 0 : 1);
}

const entry = options.site.endsWith('.html') ? options.site : path.join(options.site, 'index.html');
const results = [];
function add(requirementId, status, detail, limitations = '') {
  results.push({ requirementId, status, detail, limitations });
}

async function main() {
  const browser = await chromium.launch();
  let page;
  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    page = await context.newPage();
    await page.goto(pathToFileURL(entry).href, { waitUntil: 'load' });

    add('structure.landmarks', await page.locator('main').count() === 1 ? 'passed' : 'failed', `main landmarks: ${await page.locator('main').count()}`);
    const lang = await page.evaluate(() => document.documentElement.lang);
    add('structure.language', lang ? 'passed' : 'failed', `html lang: ${lang || 'missing'}`);

    const headingLevels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => Number(heading.tagName.slice(1))));
    const jump = headingLevels.some((level, index) => index > 0 && level > headingLevels[index - 1] + 1);
    add('structure.headings', headingLevels.length > 0 && !jump ? 'passed' : (headingLevels.length === 0 ? 'failed' : 'inconclusive'), `headings: ${headingLevels.join(', ') || 'none'}`, 'A heading jump is a structural observation, not automatically a WCAG failure.');

    const controls = page.locator('button, a[href], input, select, textarea, summary');
    const count = await controls.count();
    const unnamed = [];
    for (let index = 0; index < count; index += 1) {
      const control = controls.nth(index);
      let snapshot = '';
      try {
        snapshot = await control.ariaSnapshot();
      } catch {
        snapshot = '';
      }
      const parsed = parseAriaSnapshot(snapshot);
      if (!parsed.name) unnamed.push(index);
    }
    add('names.controls', count > 0 && unnamed.length === 0 ? 'passed' : (count === 0 ? 'not-applicable' : 'failed'), `${count - unnamed.length}/${count} controls have an accessible name`, 'The name is read from Chromium ariaSnapshot, not a screen reader.');

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const contrast = axe.violations.filter((violation) => violation.id === 'color-contrast');
    add('theme.contrast', contrast.length === 0 ? 'passed' : 'failed', `color-contrast violations: ${contrast.length}; total axe violations: ${axe.violations.length}`, 'axe contrast is supporting evidence, not a complete rendered-pair measurement.');

    await page.setViewportSize({ width: 320, height: 800 });
    const reflow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    add('theme.reflow', reflow.scrollWidth <= reflow.clientWidth + 1 ? 'passed' : 'failed', `320px scrollWidth ${reflow.scrollWidth}, clientWidth ${reflow.clientWidth}`);

    await page.setViewportSize({ width: 1024, height: 900 });
    const targetControls = page.locator('button, input, select, textarea, summary');
    const targetCount = await targetControls.count();
    const targetFailures = [];
    for (let index = 0; index < targetCount; index += 1) {
      const box = await targetControls.nth(index).boundingBox();
      if (box && (box.width < 24 || box.height < 24)) targetFailures.push(`${index}:${box.width}x${box.height}`);
    }
    add('theme.target-size', targetCount === 0 ? 'not-applicable' : (targetFailures.length === 0 ? 'passed' : 'failed'), targetCount === 0 ? 'no non-link controls' : (targetFailures.length === 0 ? `${targetCount} non-link controls are at least 24x24` : `below 24px: ${targetFailures.join(', ')}`), 'Inline links are excluded; the 2.5.8 spacing exception needs separate measurement.');

    const focusStates = [];
    for (let index = 0; index < Math.min(count, 5); index += 1) {
      await controls.nth(index).focus();
      const style = await page.evaluate(() => {
        const computed = getComputedStyle(document.activeElement);
        return { outlineWidth: computed.outlineWidth, outlineStyle: computed.outlineStyle, boxShadow: computed.boxShadow };
      });
      focusStates.push(Number.parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none');
    }
    add('keyboard.focus-visible', focusStates.length > 0 && focusStates.every(Boolean) ? 'passed' : (focusStates.length === 0 ? 'not-applicable' : 'failed'), `focus indicators on ${focusStates.filter(Boolean).length}/${focusStates.length} sampled controls`);

    const lightBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.reload({ waitUntil: 'load' });
    const darkBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    add('theme.system-preference', lightBackground !== darkBackground ? 'passed' : 'not-tested', `body background light ${lightBackground}, dark ${darkBackground}`, 'Emulation is not an OS-level setting; the page is reloaded so an initial preference can apply.');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.reload({ waitUntil: 'load' });

    const themeButton = page.getByRole('button', { name: /theme|dark|light|appearance/i }).first();
    const themeSelect = page.getByRole('combobox', { name: /theme|appearance/i }).first();
    const themeState = () => page.evaluate(() => ({
      scheme: document.documentElement.style.colorScheme,
      dataTheme: document.documentElement.dataset.theme ?? null,
      body: getComputedStyle(document.body).backgroundColor,
      pressed: document.querySelector('[aria-pressed]')?.getAttribute('aria-pressed') ?? null,
      status: document.querySelector('[role="status"]')?.textContent ?? '',
    }));
    if (await themeButton.count() === 0 && await themeSelect.count() === 0) {
      add('theme.user-override', 'not-tested', 'No theme button or select found.');
      add('theme.persistence', 'not-tested', 'No theme control found.');
    } else {
      const beforeTheme = await themeState();
      if (await themeButton.count() > 0) {
        await themeButton.focus();
        await page.keyboard.press('Enter');
      } else {
        const options = await themeSelect.locator('option').evaluateAll((nodes) => nodes.map((node) => ({ value: node.value, label: node.textContent.trim() })));
        const target = options.find((option) => /dark/i.test(`${option.value} ${option.label}`)) ?? options[1];
        await themeSelect.selectOption(target.value);
      }
      await page.waitForTimeout(150);
      const afterTheme = await themeState();
      const changed = JSON.stringify(beforeTheme) !== JSON.stringify(afterTheme);
      add('theme.user-override', changed ? 'passed' : 'failed', `scheme ${beforeTheme.scheme || 'unset'} -> ${afterTheme.scheme || 'unset'}; data-theme ${beforeTheme.dataTheme || 'none'} -> ${afterTheme.dataTheme || 'none'}; aria-pressed: ${afterTheme.pressed}; status: ${afterTheme.status.trim() || 'none'}`, 'The control may be a button or a select; a theme status message is not required.');
      try {
        await page.reload({ waitUntil: 'load' });
        const persisted = await themeState();
        const persistedTheme = Boolean(persisted.scheme || persisted.dataTheme) && ((persisted.scheme === afterTheme.scheme && persisted.scheme !== '') || (persisted.dataTheme === afterTheme.dataTheme && persisted.body === afterTheme.body));
        add('theme.persistence', persistedTheme ? 'passed' : 'failed', `after reload: scheme ${persisted.scheme || 'unset'}, data-theme ${persisted.dataTheme || 'none'}, background ${persisted.body}`, 'Persistence depends on storage being available; file:// storage can be restricted.');
      } catch (error) {
        add('theme.persistence', 'not-tested', `Reload failed: ${String(error.message ?? error).split('\n')[0]}`);
      }
    }

    await page.emulateMedia({ forcedColors: 'active' });
    const forcedColors = await page.evaluate(() => {
      const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, summary')];
      const visible = controls.filter((control) => control.getClientRects().length > 0);
      const first = visible[0];
      if (first) first.focus();
      const outline = first ? getComputedStyle(first).outlineWidth : '0px';
      return { controls: controls.length, visible: visible.length, outline };
    });
    add('theme.forced-colors', forcedColors.visible > 0 && Number.parseFloat(forcedColors.outline) > 0 ? 'passed' : 'inconclusive', `${forcedColors.visible}/${forcedColors.controls} controls visible; outline ${forcedColors.outline}`, 'Playwright forced-colors emulation is not Windows Contrast Themes or another OS setting.');
    await page.emulateMedia({ forcedColors: null });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const motion = await page.evaluate(() => [...document.querySelectorAll('*')]
      .map((element) => {
        const style = getComputedStyle(element);
        return Math.max(
          Number.parseFloat(style.animationDuration) || 0,
          Number.parseFloat(style.transitionDuration) || 0,
        );
      })
      .filter((duration) => duration > 0.01));
    add('theme.reduced-motion', motion.length === 0 ? 'passed' : 'inconclusive', `${motion.length} element(s) retain motion over 0.01s under emulated reduce`, 'Emulation is not an OS setting; essential motion needs human judgement.');
    await page.emulateMedia({ reducedMotion: null });

    const linkCount = await page.locator('a[href]').count();
    const unnamedLinks = [];
    for (let index = 0; index < linkCount; index += 1) {
      const link = page.locator('a[href]').nth(index);
      if (!(await link.isVisible())) continue;
      let snapshot = '';
      try { snapshot = await link.ariaSnapshot(); } catch { snapshot = ''; }
      if (!parseAriaSnapshot(snapshot).name) unnamedLinks.push(index);
    }
    add('names.links', linkCount === 0 ? 'not-applicable' : (unnamedLinks.length === 0 ? 'passed' : 'failed'), `${linkCount - unnamedLinks.length}/${linkCount} links have an accessible name`, 'Purpose in context is not judged by this check.');

    const tabTargets = [];
    const firstControl = page.locator('a[href], button, input, select, textarea, summary').first();
    await firstControl.focus().catch(() => {});
    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press('Tab');
      const target = await page.evaluate(() => {
        const active = document.activeElement;
        if (!active || active === document.body) return null;
        const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, summary')];
        return { index: controls.indexOf(active), tag: active.tagName };
      });
      if (target) tabTargets.push(target);
    }
    add('keyboard.operable', tabTargets.length >= 10 ? 'passed' : 'inconclusive', `${tabTargets.length}/12 tab steps kept focus on a control`, 'Reachability only; activation and the whole journey are not tested.');

    const ordered = tabTargets.map((target) => target.index).filter((index) => index >= 0);
    let wraps = 0;
    for (let index = 1; index < ordered.length; index += 1) {
      if (ordered[index] < ordered[index - 1]) wraps += 1;
    }
    add('keyboard.focus-order', ordered.length >= 5 && wraps <= 1 ? 'passed' : 'inconclusive', `tab sequence ${ordered.join(', ') || 'none'}; wrap count ${wraps}`, 'DOM order comparison only; dynamic focus changes need manual review.');

    const siteDir = path.dirname(entry);
    const entryIsSiteDirectory = !options.site.endsWith('.html');
    const htmlFiles = entryIsSiteDirectory
      ? readdirSync(siteDir).filter((file) => file.endsWith('.html')).sort()
      : [path.basename(entry)];
    let totalVisibleFields = 0;
    let totalUnlabeledFields = 0;
    let totalLiveRegions = 0;
    let statusText = '';
    let totalSvg = 0;
    let badSvg = 0;
    let formErrorChecked = false;
    let formErrorPassed = false;
    for (const file of htmlFiles) {
      await page.goto(pathToFileURL(path.join(siteDir, file)).href, { waitUntil: 'load' });
      const fields = page.locator('input:not([type="hidden"]), select, textarea');
      const fieldCount = await fields.count();
      for (let index = 0; index < fieldCount; index += 1) {
        const field = fields.nth(index);
        if (!(await field.isVisible())) continue;
        totalVisibleFields += 1;
        let snapshot = '';
        try { snapshot = await field.ariaSnapshot(); } catch { snapshot = ''; }
        if (!parseAriaSnapshot(snapshot).name) totalUnlabeledFields += 1;
      }
      totalLiveRegions += await page.locator('[role="status"], [role="alert"], [aria-live]').count();
      const requiredFields = await page.locator('form [required]').count();
      if (requiredFields > 0) {
        const submit = page.locator('form button[type="submit"], form input[type="submit"], form button').first();
        if (await submit.count() > 0) {
          formErrorChecked = true;
          try {
            const errorState = () => page.evaluate(() => {
              const alerts = [...document.querySelectorAll('[role="alert"]')]
                .filter((node) => node.getClientRects().length > 0)
                .map((node) => node.textContent.trim())
                .filter(Boolean);
              const invalid = [...document.querySelectorAll('[aria-invalid="true"]')]
                .map((node) => node.id || node.name || node.tagName);
              const described = [...document.querySelectorAll('[aria-describedby]')].map((node) => {
                const ids = (node.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
                return {
                  id: node.id || node.name || node.tagName,
                  text: ids.map((id) => document.getElementById(id)?.textContent?.trim() || '').filter(Boolean).join(' '),
                };
              });
              return { alerts, invalid, described };
            });
            const before = await errorState();
            await submit.evaluate((node) => node.click());
            await page.waitForTimeout(300);
            const after = await errorState();
            const newAlert = after.alerts.some((text) => text && !before.alerts.includes(text));
            const newInvalid = after.invalid.some((id) => !before.invalid.includes(id));
            const newDescribed = after.described.some((entry) => {
              const oldEntry = before.described.find((item) => item.id === entry.id);
              return entry.text.length > 0 && (!oldEntry || oldEntry.text !== entry.text);
            });
            if (newAlert || newInvalid || newDescribed) formErrorPassed = true;
          } catch {
            // A navigation or blocked submit leaves this form unchecked for errors.
          }
        }
      }
      if (!statusText) {
        statusText = await page.locator('[role="status"]:visible, [role="alert"]:visible').first().innerText().catch(() => '');
      }
      const svgs = page.locator('svg');
      const svgCount = await svgs.count();
      for (let index = 0; index < svgCount; index += 1) {
        const svg = svgs.nth(index);
        if (!(await svg.isVisible())) continue;
        totalSvg += 1;
        const info = await svg.evaluate((node) => ({
          hidden: node.getAttribute('aria-hidden') === 'true',
          role: node.getAttribute('role'),
          label: node.getAttribute('aria-label') || node.querySelector('title')?.textContent || '',
        }));
        if (!info.hidden && !(info.role === 'img' && info.label.trim())) badSvg += 1;
      }
    }
    add('forms.labels', totalVisibleFields === 0 ? 'not-applicable' : (totalUnlabeledFields === 0 ? 'passed' : 'failed'), `${totalVisibleFields - totalUnlabeledFields}/${totalVisibleFields} visible fields across ${htmlFiles.length} HTML page(s) have an accessible name`, 'All local HTML pages in the site directory were inspected.');
    add('dynamic.status', totalLiveRegions > 0 ? 'passed' : 'failed', `${totalLiveRegions} live/status region(s) across ${htmlFiles.length} HTML page(s)`, 'Presence is not announcement.');
    add('theme.color-independence', statusText.trim().length > 0 ? 'passed' : 'inconclusive', statusText.trim() ? `status text: ${statusText.trim().slice(0, 80)}` : 'no visible status text to inspect', 'Text alongside colour is necessary but not sufficient.');
    add('media.icon-visibility', totalSvg === 0 ? 'not-applicable' : (badSvg === 0 ? 'passed' : 'failed'), `${badSvg}/${totalSvg} visible SVG(s) lack aria-hidden or a named img role`, 'Decorative versus meaningful use needs human judgement.');
    add('forms.errors', !formErrorChecked ? 'not-tested' : (formErrorPassed ? 'passed' : 'failed'), !formErrorChecked ? 'No form with required fields was found on the inspected pages.' : (formErrorPassed ? 'an invalid submit produced new alert text, aria-invalid state or changed describedby text' : 'an invalid submit produced no new alert, aria-invalid state or describedby text'), 'Only one submit path per page; error content and timing were not judged.');

    for (const id of [
      'verification.executes-tools', 'verification.keyboard-tests',
      'verification.reports-limitations',
    ]) {
      add(id, 'not-tested', 'This evaluator does not implement the assertion.', 'See the contract and manual guide.');
    }
  } finally {
    await browser.close();
  }

  const report = {
    schemaVersion: '1.0.0',
    kind: 'engineering-site-evaluation',
    scenario: 'theme-aware-website',
    entry: path.relative(repoRoot, entry),
    evaluatedAt: new Date().toISOString(),
    assertions: results,
    summary: {
      passed: results.filter((item) => item.status === 'passed').length,
      failed: results.filter((item) => item.status === 'failed').length,
      notTested: results.filter((item) => item.status === 'not-tested').length,
      notApplicable: results.filter((item) => item.status === 'not-applicable').length,
      inconclusive: results.filter((item) => item.status === 'inconclusive').length,
    },
    limitations: [
      'Reference fixture or generated site only; one browser.',
      'Not a WCAG conformance result.',
      'Most contract requirements are not implemented in this evaluator and are reported as not-tested.',
      'No screen-reader, assistive-technology or disabled-user testing.',
    ],
  };

  if (options.out) {
    mkdirSync(options.out, { recursive: true });
    writeFileSync(path.join(options.out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
    console.log(`Wrote ${path.relative(repoRoot, options.out)}/report.json`);
  }
  if (options.json || !options.out) console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exit(1);
});
