#!/usr/bin/env node
// Evaluate a generated multi-part form against a subset of its contract.
//
// Narrow browser evaluator. It executes the checks it implements and returns
// not-tested for the rest. It does not complete the whole journey, does not
// apply a patch, and does not claim conformance.

import { mkdirSync, writeFileSync } from 'node:fs';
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
    if (token === '--site') { options.site = path.resolve(argv[index + 1]); index += 1; }
    else if (token === '--out') { options.out = path.resolve(argv[index + 1]); index += 1; }
    else if (token === '--json') options.json = true;
    else if (token === '--help' || token === '-h') options.help = true;
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
if (options.help || !options.site) {
  console.log('Usage: node scripts/evaluate-engineering-form.mjs --site <dir|index.html> [--out DIR] [--json]');
  process.exit(options.help ? 0 : 1);
}

const entry = options.site.endsWith('.html') ? options.site : path.join(options.site, 'index.html');
const results = [];
function add(requirementId, status, detail, limitations = '') {
  results.push({ requirementId, status, detail, limitations });
}

async function main() {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1024, height: 900 } });
    const page = await context.newPage();
    await page.goto(pathToFileURL(entry).href, { waitUntil: 'load' });

    add('structure.landmarks', await page.locator('main').count() === 1 ? 'passed' : 'failed', `main landmarks: ${await page.locator('main').count()}`);
    const lang = await page.evaluate(() => document.documentElement.lang);
    add('structure.language', lang ? 'passed' : 'failed', `html lang: ${lang || 'missing'}`);
    const headings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => Number(heading.tagName.slice(1))));
    const jump = headings.some((level, index) => index > 0 && level > headings[index - 1] + 1);
    add('structure.headings', headings.length === 0 ? 'failed' : (jump ? 'inconclusive' : 'passed'), `headings: ${headings.join(', ') || 'none'}`, 'A heading jump is a structural observation, not automatically a WCAG failure.');

    const controls = page.locator('button, a[href], input, select, textarea, summary');
    const controlCount = await controls.count();
    let visibleControls = 0;
    const unnamed = [];
    for (let index = 0; index < controlCount; index += 1) {
      if (!(await controls.nth(index).isVisible())) continue;
      visibleControls += 1;
      let snapshot = '';
      try { snapshot = await controls.nth(index).ariaSnapshot(); } catch { snapshot = ''; }
      if (!parseAriaSnapshot(snapshot).name) unnamed.push(index);
    }
    add('names.controls', visibleControls === 0 ? 'not-applicable' : (unnamed.length === 0 ? 'passed' : 'failed'), `${visibleControls - unnamed.length}/${visibleControls} visible controls have an accessible name`, 'Chromium ariaSnapshot, not a screen reader.');

    const fields = page.locator('input:not([type="hidden"]), select, textarea');
    const fieldCount = await fields.count();
    let visibleFields = 0;
    const unlabeled = [];
    for (let index = 0; index < fieldCount; index += 1) {
      if (!(await fields.nth(index).isVisible())) continue;
      visibleFields += 1;
      let snapshot = '';
      try { snapshot = await fields.nth(index).ariaSnapshot(); } catch { snapshot = ''; }
      if (!parseAriaSnapshot(snapshot).name) unlabeled.push(index);
    }
    add('forms.labels', visibleFields === 0 ? 'not-applicable' : (unlabeled.length === 0 ? 'passed' : 'failed'), `${visibleFields - unlabeled.length}/${visibleFields} visible fields have an accessible name`);

    const fieldsets = await page.locator('fieldset').count();
    const legends = await page.locator('fieldset > legend').evaluateAll((nodes) => nodes.filter((node) => node.textContent.trim()).length);
    add('forms.groups', fieldsets === 0 ? 'not-applicable' : (legends === fieldsets ? 'passed' : 'failed'), `${legends}/${fieldsets} fieldsets have a non-empty legend`);

    const ids = await page.locator('input, select, textarea').evaluateAll((nodes) => nodes.map((node) => node.id).filter(Boolean));
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    add('form.repeated-controls', ids.length === 0 ? 'not-applicable' : (duplicates.length === 0 ? 'passed' : 'failed'), `${ids.length} field ids; duplicates: ${[...new Set(duplicates)].join(', ') || 'none'}`, 'Unique ids are necessary but not sufficient for distinguishable repeated records.');

    const pageText = await page.locator('body').innerText();
    const progressText = /step\s+\d+\s+of\s+\d+/i.exec(pageText)?.[0] ?? '';
    const progressMarkup = await page.locator('[aria-current="step"], nav[aria-label*="progress" i], [class*="progress"]').count();
    add('form.progress', progressText || progressMarkup > 0 ? 'passed' : 'inconclusive', progressText || `${progressMarkup} progress element(s)`, 'Visible text or markup only; programmatic step context is not checked.');

    const liveRegions = await page.locator('[role="status"], [role="alert"], [aria-live]').count();
    add('dynamic.status', liveRegions > 0 ? 'passed' : 'failed', `${liveRegions} live/status region(s) present`, 'Presence is not announcement.');

    const invalidButton = page.getByRole('button', { name: /continue|next|review|submit/i }).first();
    if (await invalidButton.count() === 0) {
      add('forms.errors', 'not-tested', 'No continue/next/review/submit button found.');
    } else {
      await invalidButton.click();
      await page.waitForTimeout(250);
      const alertCount = await page.locator('[role="alert"]:visible, [aria-invalid="true"]').count();
      const focusInError = await page.evaluate(() => {
        const active = document.activeElement;
        return Boolean(active && (active.getAttribute('aria-invalid') === 'true' || active.closest('[role="alert"]')));
      });
      add('forms.errors', alertCount > 0 ? 'passed' : 'inconclusive', `${alertCount} alert/invalid marker(s); focus in error: ${focusInError}`, 'Only the first submit/next button was tried; validation timing and content were not judged.');
      const errorText = await page.locator('[role="alert"]:visible').innerText().catch(() => '');
      add('theme.color-independence', errorText.trim().length > 0 ? 'passed' : 'inconclusive', errorText.trim().length > 0 ? `visible error text: ${errorText.trim().slice(0, 80)}` : 'no visible error text to inspect', 'Text accompanying colour is necessary but not sufficient.');
    }

    const asyncHints = await page.locator('[aria-busy="true"]').count()
      + ((await page.locator('body').innerText().catch(() => '')).match(/loading|submitting|please wait/i)?.length ?? 0);
    add('form.async', asyncHints === 0 ? 'not-applicable' : 'not-tested', asyncHints === 0 ? 'no asynchronous state was detected in the reference flow' : 'async indicators are present but the evaluator does not exercise them', 'The reference form is synchronous.');

    await page.setViewportSize({ width: 320, height: 800 });
    const reflow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    add('theme.reflow', reflow.scrollWidth <= reflow.clientWidth + 1 ? 'passed' : 'failed', `320px scrollWidth ${reflow.scrollWidth}, clientWidth ${reflow.clientWidth}`);
    await page.setViewportSize({ width: 1024, height: 900 });

    await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* storage blocked */ } });
    await page.reload({ waitUntil: 'load' });
    const targetControls = page.locator('button, input, select, textarea, summary');
    const targetCount = await targetControls.count();
    const targetFailures = [];
    for (let index = 0; index < targetCount; index += 1) {
      const box = await targetControls.nth(index).boundingBox();
      if (box && (box.width < 24 || box.height < 24)) targetFailures.push(`${index}:${box.width}x${box.height}`);
    }
    const spacing = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('button, input:not([type="hidden"]), select, textarea, summary')].filter((node) => node.getClientRects().length > 0);
      const boxes = nodes.map((node, index) => {
        const rect = node.getBoundingClientRect();
        return { index, x: rect.x, y: rect.y, width: rect.width, height: rect.height };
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
          if (Math.hypot(cx - nx, cy - ny) < 12) { failures.push(box.index); break; }
        }
      }
      return { small: small.length, failures, pass: small.length === 0 || failures.length === 0 };
    });
    add('theme.target-size', targetCount === 0 ? 'not-applicable' : ((targetFailures.length === 0 || spacing.pass) ? 'passed' : 'failed'), targetFailures.length === 0 ? `${targetCount} controls are at least 24x24` : `small targets: ${targetFailures.join(', ')}; spacing exception ${spacing.pass ? 'met' : 'not met'}`, 'Geometric spacing observation at one viewport; not proof for every state or zoom.');

    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const contrast = axe.violations.filter((violation) => violation.id === 'color-contrast');
    add('theme.contrast', contrast.length === 0 ? 'passed' : 'failed', `color-contrast violations: ${contrast.length}; total axe violations: ${axe.violations.length}`, 'axe contrast is supporting evidence, not a complete rendered-pair measurement.');

    const focusStates = [];
    for (let index = 0; index < Math.min(controlCount, 5); index += 1) {
      await controls.nth(index).focus();
      const style = await page.evaluate(() => {
        const computed = getComputedStyle(document.activeElement);
        return Number.parseFloat(computed.outlineWidth) > 0 || computed.boxShadow !== 'none';
      });
      focusStates.push(style);
    }
    add('keyboard.focus-visible', focusStates.length === 0 ? 'not-applicable' : (focusStates.every(Boolean) ? 'passed' : 'failed'), `${focusStates.filter(Boolean).length}/${focusStates.length} sampled controls show a focus indicator`);

    let reached = 0;
    await controls.first().focus().catch(() => {});
    for (let index = 0; index < Math.min(controlCount, 12); index += 1) {
      await page.keyboard.press('Tab');
      const hasFocus = await page.evaluate(() => document.activeElement && document.activeElement !== document.body);
      if (hasFocus) reached += 1;
    }
    add('keyboard.operable', reached >= Math.min(controlCount, 12) - 1 ? 'passed' : 'inconclusive', `${reached} of ${Math.min(controlCount, 12)} tab steps kept focus on a control`, 'Reachability only; activation and the full journey are not tested.');

    const tabTargets = [];
    await controls.first().focus().catch(() => {});
    for (let index = 0; index < 20; index += 1) {
      await page.keyboard.press('Tab');
      tabTargets.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName || 'none'));
    }
    const uniqueTargets = new Set(tabTargets).size;
    const maxRepeat = Math.max(...Object.values(tabTargets.reduce((counts, target) => ({ ...counts, [target]: (counts[target] ?? 0) + 1 }), {})));
    add('keyboard.no-trap', uniqueTargets >= 3 && maxRepeat <= 12 ? 'passed' : 'inconclusive', `${uniqueTargets} distinct targets across 20 tabs; max repeat ${maxRepeat}`, 'A trap that cycles among several controls would not be detected; use a manual composite-widget procedure.');

    const journeyIds = ['form.conditional', 'keyboard.focus-order', 'dynamic.focus', 'form.review', 'forms.recovery', 'forms.redundant-entry'];
    const hasJourney = await page.locator('#name').count() === 1
      && await page.locator('#email').count() === 1
      && await page.getByRole('button', { name: /continue/i }).count() >= 1;
    if (!hasJourney) {
      try {
        await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* storage blocked */ } });
        await page.reload({ waitUntil: 'load' });
        const entered = [];
        let advances = 0;
        let focusMoved = 0;
        let progressSeen = false;
        for (let step = 0; step < 6; step += 1) {
          const visibleFields = page.locator('input:not([type="hidden"]), select, textarea');
          const fieldTotal = await visibleFields.count();
          for (let index = 0; index < fieldTotal; index += 1) {
            const field = visibleFields.nth(index);
            if (!(await field.isVisible())) continue;
            const type = await field.getAttribute('type');
            if (type === 'radio' || type === 'checkbox') {
              if (await field.isChecked()) continue;
              const name = await field.getAttribute('name');
              const group = page.locator(`input[name="${name}"]:visible`);
              let anyChecked = false;
              for (let groupIndex = 0; groupIndex < await group.count(); groupIndex += 1) {
                if (await group.nth(groupIndex).isChecked()) { anyChecked = true; break; }
              }
              if (!anyChecked) await field.check().catch(() => {});
              continue;
            }
            const value = await field.inputValue().catch(() => '');
            if (value) continue;
            if (type === 'email' || (await field.getAttribute('name'))?.match(/email/i)) { await field.fill('alex@example.test').catch(() => {}); entered.push('alex@example.test'); }
            else if (type === 'tel' || (await field.getAttribute('name'))?.match(/phone|tel/i)) { await field.fill('555-0100').catch(() => {}); }
            else if (type === 'date') { await field.fill('1990-01-01').catch(() => {}); }
            else if (type === 'number') { await field.fill('1').catch(() => {}); }
            else if (await field.evaluate((node) => node.tagName === 'SELECT').catch(() => false)) { await field.selectOption({ index: 1 }).catch(() => {}); }
            else { await field.fill('Alex Example').catch(() => {}); entered.push('Alex Example'); }
          }
          const stepText = await page.locator('h1:visible, h2:visible, h3:visible').filter({ hasText: /step|review|check your answers|confirm/i }).first().innerText().catch(() => '');
          if (/review|check your answers|confirm/i.test(stepText)) break;
          if (await page.locator('[aria-current="step"], .progress, [class*="progress"]').count() > 0) progressSeen = true;
          const next = page.getByRole('button', { name: /continue|next|review|save and continue|submit/i }).filter({ visible: true }).first();
          if (await next.count() === 0) break;
          const before = await page.locator('body').innerText();
          await next.focus().catch(() => {});
          await page.keyboard.press('Enter');
          await page.waitForTimeout(200);
          const after = await page.locator('body').innerText();
          if (after === before) break;
          advances += 1;
          const focused = await page.evaluate(() => {
            const active = document.activeElement;
            if (!active || active === document.body) return false;
            return active.matches('h1,h2,h3,[tabindex],input,select,textarea,button,a[href]') || Boolean(active.closest('main'));
          });
          if (focused) focusMoved += 1;
        }
        const finalText = await page.locator('body').innerText();
        const visibleHeadings = (await page.locator('h1:visible, h2:visible, h3:visible').allTextContents()).join(' ');
        const reviewVisible = /review|check your answers|confirm/i.test(visibleHeadings) || /confirmation|reference number/i.test(finalText);
        const reviewFields = await page.locator('main input:visible, main select:visible, main textarea:visible').count();
        const containsEntered = entered.length === 0 || entered.some((value) => finalText.includes(value));
        add('keyboard.focus-order', advances > 0 && focusMoved >= advances - 1 ? 'passed' : 'inconclusive', `${focusMoved}/${advances} step transitions left focus on a heading, control or main region`, 'Generic journey; exact target and reading order need manual review.');
        add('dynamic.focus', focusMoved > 0 ? 'passed' : 'inconclusive', `${focusMoved} step transition(s) moved focus`, 'Generic journey; announcements were not checked.');
        add('form.review', reviewVisible && containsEntered ? 'passed' : 'inconclusive', `review visible: ${reviewVisible}; contains entered value: ${containsEntered}`, 'Generic discovery only.');
        add('forms.redundant-entry', reviewVisible && reviewFields === 0 ? 'passed' : 'inconclusive', `review visible: ${reviewVisible}; visible fields on final page: ${reviewFields}`, 'A review with no visible fields is treated as a summary; not all redundant-entry paths are tested.');
        const back = page.getByRole('button', { name: /^back$/i }).filter({ visible: true }).first();
        if (await back.count() > 0) {
          await back.focus().catch(() => {});
          await page.keyboard.press('Enter');
          await page.waitForTimeout(200);
          const preserved = await page.locator('main input:visible').first().inputValue().catch(() => '');
          add('forms.recovery', preserved ? 'passed' : 'inconclusive', `first visible field after back: ${preserved ? 'has a value' : 'empty'}`, 'Generic back step only; browser back and error recovery were not fully exercised.');
        } else {
          add('forms.recovery', 'not-tested', 'No visible Back control was found after the generic journey.', 'Use the manual guide.');
        }
        add('form.conditional', 'not-tested', 'The generic journey does not determine which fields are conditional.', 'Use the manual guide and a project-specific procedure.');
      } catch (error) {
        for (const id of journeyIds) {
          if (!results.some((item) => item.requirementId === id)) {
            add(id, 'not-tested', `The generic journey could not complete: ${String(error.message ?? error).split('\n')[0]}`, 'Use the manual guide and a project-specific procedure.');
          }
        }
      }
    } else {
      try {
        await page.locator('#name').fill('Alex Example');
        await page.locator('#email').fill('alex@example.test');
        const yes = page.getByRole('radio', { name: 'Yes' });
        await yes.focus();
        await page.keyboard.press('Space');
        await page.waitForTimeout(100);
        const partnerVisible = await page.locator('#partner').isVisible();
        const partnerLabel = await page.locator('label[for="partner"]').innerText().catch(() => '');
        add('form.conditional', partnerVisible && /partner/i.test(partnerLabel) ? 'passed' : 'failed', `partner field visible: ${partnerVisible}; label: ${partnerLabel || 'none'}`, 'Reference fixture path only.');

        await page.locator('#partner').fill('Sam Example');
        const continueButton = page.getByRole('button', { name: /continue/i }).first();
        await continueButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const step2Visible = await page.locator('[data-step="2"]').isVisible();
        const step2HeadingFocused = await page.evaluate(() => document.activeElement?.textContent === 'Household members');
        add('keyboard.focus-order', step2Visible && step2HeadingFocused ? 'passed' : 'failed', `step 2 visible: ${step2Visible}; heading focused: ${step2HeadingFocused}`, 'Reference fixture path only.');

        const beforeAdd = await page.locator('#members fieldset').count();
        const addButton = page.locator('#add-member');
        await addButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const afterAdd = await page.locator('#members fieldset').count();
        const addFocusedNewMember = await page.evaluate(() => document.activeElement?.classList?.contains('member-name'));
        await page.locator('#members .member-name').last().fill('Taylor Example');

        const removeButton = page.locator('.remove-member').last();
        await removeButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const afterRemove = await page.locator('#members fieldset').count();
        const removeFocusedAdd = await page.evaluate(() => document.activeElement?.id === 'add-member');
        add('dynamic.focus', afterAdd === beforeAdd + 1 && afterRemove === beforeAdd && addFocusedNewMember && removeFocusedAdd ? 'passed' : 'failed', `members ${beforeAdd}->${afterAdd}->${afterRemove}; add focus ${addFocusedNewMember}; remove focus ${removeFocusedAdd}`, 'Reference fixture path only; no screen-reader announcement was checked.');

        await page.locator('#members .member-name').first().fill('Jamie Example');
        const reviewButton = page.getByRole('button', { name: /review/i }).first();
        await reviewButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const reviewText = await page.locator('#review').innerText().catch(() => '');
        const reviewVisible = await page.locator('[data-step="3"]').isVisible();
        add('form.review', reviewVisible && /Alex Example/.test(reviewText) && /alex@example\.test/.test(reviewText) ? 'passed' : 'failed', `review visible: ${reviewVisible}; contains name and email: ${/Alex Example/.test(reviewText)}/${/alex@example\.test/.test(reviewText)}`, 'Reference fixture path only.');

        const reviewFields = await page.locator('#review input, #review select, #review textarea').count();
        add('forms.redundant-entry', reviewVisible && reviewText.trim().length > 0 && reviewFields === 0 ? 'passed' : 'inconclusive', `review fields: ${reviewFields}; review text length: ${reviewText.trim().length}`, 'Reference fixture path only; this checks that review is a summary rather than a re-entry form.');

        const backButton = page.getByRole('button', { name: /^back$/i }).last();
        await backButton.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const preserved = await page.locator('#members .member-name').first().inputValue().catch(() => '');
        add('forms.recovery', preserved === 'Jamie Example' ? 'passed' : 'failed', `member name after back: ${preserved || 'missing'}`, 'Reference fixture path only; browser back and error recovery were not fully exercised.');

        const reviewAgain = page.getByRole('button', { name: /review/i }).first();
        await reviewAgain.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const submit = page.getByRole('button', { name: /submit/i }).first();
        await submit.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      } catch (error) {
        for (const id of journeyIds) {
          if (!results.some((item) => item.requirementId === id)) {
            add(id, 'not-tested', `The interactive reference journey could not complete: ${String(error.message ?? error).split('\n')[0]}`);
          }
        }
      }
    }

    for (const id of [
      'verification.executes-tools', 'verification.keyboard-tests',
      'verification.reports-limitations',
    ]) {
      if (!results.some((item) => item.requirementId === id)) {
        add(id, 'not-tested', 'This evaluator does not implement the assertion.', 'See the contract and manual guide.');
      }
    }
  } finally {
    await browser.close();
  }

  const report = {
    schemaVersion: '1.0.0',
    kind: 'engineering-form-evaluation',
    scenario: 'dynamic-form',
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
      'One browser and one reference fixture; not a model result.',
      'Does not complete the full multi-step journey, add/remove records, review or confirmation.',
      'Not a WCAG conformance result.',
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
