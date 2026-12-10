/**
 * Executed-evidence check for the settings dialog focus repair.
 *
 * Usage: node verify-dialog-focus.cjs [path-to-html]
 *   default target: ./index.html
 *
 * Runs the same interaction sequence against whatever file is passed, so the
 * test can be shown to fail on the defective page and pass on the repaired one.
 * Playwright is loaded from the surrounding repository installation; nothing is
 * installed or added as a project dependency.
 */
'use strict';

const path = require('path');
const { chromium } = require('$REPO/node_modules/playwright');

const target = path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
const url = 'file://' + target;

const results = [];
function record(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`);
}

async function active(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { id: null, tag: null, text: null, inDialog: false };
    return {
      id: el.id || null,
      tag: el.tagName.toLowerCase(),
      text: (el.textContent || '').trim().slice(0, 40),
      inDialog: !!el.closest('dialog'),
    };
  });
}

async function dialogOpen(page) {
  return page.evaluate(() => document.getElementById('settings-dialog').open);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto(url);

  // 1. Keyboard reaches the opener.
  await page.keyboard.press('Tab');
  let a = await active(page);
  record('Tab reaches the opener button', a.id === 'open-settings', JSON.stringify(a));

  // 2. Enter opens the dialog and focus moves inside it.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  const opened = await dialogOpen(page);
  a = await active(page);
  record('Enter opens the dialog', opened === true, 'dialog.open=' + opened);
  record('Focus moves into the dialog on open', a.inDialog === true, JSON.stringify(a));

  // 3. While the modal is open, background page content is never reachable by
  //    Tab, and the dialog stays open. (Chromium may pass focus to browser
  //    chrome between dialog wraps; the page reports body + document.hasFocus()
  //    false in that state, which is not page content.)
  const seen = [];
  let backgroundReached = false;
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(40);
    const s = await active(page);
    seen.push(s.tag === 'body' ? 'browser-chrome' : s.id || s.tag);
    const onBackground = await page.evaluate(
      () => !!document.activeElement && !!document.activeElement.closest('main')
    );
    if (onBackground) backgroundReached = true;
  }
  record('Background content is not reachable while dialog is open', !backgroundReached, seen.join(' > '));
  record('Dialog stays open during Tab cycle', (await dialogOpen(page)) === true, '');
  // Return focus inside the dialog before testing Escape.
  await page.evaluate(() => document.getElementById('close-settings').focus());

  // 4. Escape closes and returns focus to the opener.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  const closedByEscape = !(await dialogOpen(page));
  a = await active(page);
  record('Escape closes the dialog', closedByEscape === true, 'dialog.open=' + !closedByEscape);
  record(
    'Escape returns focus to the opener',
    a.id === 'open-settings',
    JSON.stringify(a)
  );

  // 5. Reopen and close with the Close button via keyboard.
  await page.keyboard.press('Enter'); // opener still focused
  await page.waitForTimeout(100);
  record('Opener still works after Escape close', (await dialogOpen(page)) === true, '');
  a = await active(page);
  record('Focus moves into the dialog on reopen', a.inDialog === true, JSON.stringify(a));
  await page.keyboard.press('Enter'); // activate Close
  await page.waitForTimeout(150);
  const closedByButton = !(await dialogOpen(page));
  a = await active(page);
  record('Close button closes the dialog', closedByButton === true, 'dialog.open=' + !closedByButton);
  record(
    'Close button returns focus to the opener',
    a.id === 'open-settings',
    JSON.stringify(a)
  );

  // 6. Pointer path still works and also restores focus to the opener.
  await page.click('#open-settings');
  await page.waitForTimeout(100);
  record('Pointer opens the dialog', (await dialogOpen(page)) === true, '');
  a = await active(page);
  record('Focus moves into the dialog on pointer open', a.inDialog === true, JSON.stringify(a));
  await page.click('#close-settings');
  await page.waitForTimeout(150);
  record('Pointer close closes the dialog', (await dialogOpen(page)) === false, '');
  a = await active(page);
  record(
    'Pointer close returns focus to the opener',
    a.id === 'open-settings',
    JSON.stringify(a)
  );

  // 7. Rest of the page still works and the opener is still the first Tab stop.
  await page.keyboard.press('Escape'); // no-op when closed; must not throw
  await page.waitForTimeout(50);
  const pageStillWorks = await page.evaluate(() => {
    const main = document.querySelector('main');
    const heading = document.querySelector('h1');
    return (
      !!main &&
      !!heading &&
      main.textContent.includes('Account settings') &&
      !document.getElementById('settings-dialog').open
    );
  });
  record('Rest of the page remains intact', pageStillWorks === true, '');
  record('No page errors', consoleErrors.length === 0, consoleErrors.join('; '));

  // Final Tab-cycle sanity: from the opener, Shift+Tab should leave focus on the
  // page rather than land inside the closed dialog.
  await page.evaluate(() => document.getElementById('open-settings').focus());
  await page.keyboard.press('Shift+Tab');
  await page.waitForTimeout(50);
  a = await active(page);
  record('Closed dialog is not in the tab order', a.inDialog === false, JSON.stringify(a));

  // 8. Fresh load: the opener shows a visible focus indicator when focused by keyboard.
  await page.goto(url);
  await page.keyboard.press('Tab');
  const focusStyle = await page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return {
      matchesFocusVisible: el.matches(':focus-visible'),
      outlineStyle: s.outlineStyle,
      outlineWidth: s.outlineWidth,
      outlineColor: s.outlineColor,
    };
  });
  record(
    'Opener shows a focus indicator when keyboard-focused',
    focusStyle.matchesFocusVisible &&
      focusStyle.outlineStyle !== 'none' &&
      parseFloat(focusStyle.outlineWidth) >= 2,
    JSON.stringify(focusStyle)
  );

  // 9. Space also opens the native button, and Space activates Close.
  await page.keyboard.press('Space');
  await page.waitForTimeout(120);
  record('Space opens the dialog', (await dialogOpen(page)) === true, '');
  a = await active(page);
  record('Focus moves into the dialog on Space open', a.inDialog === true, JSON.stringify(a));
  await page.keyboard.press('Space'); // activate Close
  await page.waitForTimeout(150);
  record('Space activates the Close button', (await dialogOpen(page)) === false, '');
  a = await active(page);
  record('Close via Space returns focus to the opener', a.id === 'open-settings', JSON.stringify(a));

  await browser.close();

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed against ${target}`);
  process.exit(failed.length === 0 ? 0 : 1);
})().catch((err) => {
  console.error('HARNESS ERROR:', err);
  process.exit(2);
});
