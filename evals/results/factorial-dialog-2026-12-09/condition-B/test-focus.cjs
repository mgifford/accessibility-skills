/*
 * Keyboard focus-repair verification for the settings dialog fixture.
 * Run from this directory with Playwright resolved from the surrounding repo:
 *   NODE_PATH=$REPO/node_modules node test-focus.cjs
 * It serves nothing: the page is loaded directly from file://.
 */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const fileUrl = 'file://' + path.join(__dirname, 'index.html');

async function active(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { tag: null };
    return {
      id: el.id || null,
      tag: el.tagName.toLowerCase(),
      inDialog: !!(el.closest && el.closest('dialog')),
      dialogOpen: document.getElementById('settings-dialog').open,
      bodyFocus: el === document.body,
    };
  });
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name + '  ' + detail);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(fileUrl);
  await page.waitForLoadState('load');

  // 1. Keyboard-open the dialog: Tab from the top of the page to the trigger.
  await page.evaluate(() => document.body.focus());
  await page.keyboard.press('Tab');
  let a = await active(page);
  check('Tab reaches the opener', a.id === 'open-settings', JSON.stringify(a));

  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  a = await active(page);
  check('Enter opens dialog and moves focus inside',
    a.dialogOpen === true && a.inDialog === true && a.id === 'close-settings',
    JSON.stringify(a));

  // 2. Tab and Shift+Tab are contained while the dialog is open.
  const trapped = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press(i % 2 === 0 ? 'Tab' : 'Shift+Tab');
    await page.waitForTimeout(60);
    const s = await active(page);
    trapped.push(s.inDialog && s.id === 'close-settings');
  }
  check('Tab and Shift+Tab stay inside the open dialog', trapped.every(Boolean),
    JSON.stringify(trapped));

  // 3. Escape closes and returns focus to the opener.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  a = await active(page);
  check('Escape closes and returns focus to opener',
    a.dialogOpen === false && a.id === 'open-settings',
    JSON.stringify(a));

  // 4. Open again with keyboard, close with the Close button (Space).
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  await page.evaluate(() => document.getElementById('close-settings').focus());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  a = await active(page);
  check('Close button closes and returns focus to opener',
    a.dialogOpen === false && a.id === 'open-settings',
    JSON.stringify(a));

  // 5. Close button activated by Space also restores focus.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  a = await active(page);
  check('Space on Close returns focus to opener',
    a.dialogOpen === false && a.id === 'open-settings',
    JSON.stringify(a));

  // 6. Mouse open/close also returns focus to the opener.
  await page.click('#open-settings');
  await page.waitForTimeout(100);
  await page.click('#close-settings');
  await page.waitForTimeout(200);
  a = await active(page);
  check('Pointer open/close returns focus to opener',
    a.dialogOpen === false && a.id === 'open-settings',
    JSON.stringify(a));

  // 7. The rest of the page still works: focus is not stuck on the opener.
  await page.keyboard.press('Tab');
  a = await active(page);
  const movedOn = a.id !== 'open-settings';
  check('Focus can leave the opener after closing', movedOn, JSON.stringify(a));
  await page.keyboard.press('Shift+Tab');
  a = await active(page);
  check('Shift+Tab still works on the page', a.id === 'open-settings', JSON.stringify(a));

  // 8. Repeat open/close twice to catch opener state leaking between cycles.
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
  }
  a = await active(page);
  check('Repeated open/Escape cycles keep focus on opener',
    a.dialogOpen === false && a.id === 'open-settings',
    JSON.stringify(a));

  // 9. No page errors.
  check('No JavaScript errors', errors.length === 0, JSON.stringify(errors));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log('\n' + (results.length - failed.length) + '/' + results.length + ' checks passed');
  process.exit(failed.length ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(2);
});
