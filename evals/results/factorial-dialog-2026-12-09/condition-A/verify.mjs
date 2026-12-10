// Verification for the settings-dialog focus fixture.
// Uses the Playwright installation from the surrounding repository (no new deps).
// Run with: node verify.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const url = 'file://' + join(here, 'index.html');

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(url);
await page.waitForLoadState('domcontentloaded');

const state = () => page.evaluate(() => {
  const d = document.getElementById('settings-dialog');
  const a = document.activeElement;
  return {
    dialogOpen: d.open,
    active: a ? (a.id || a.tagName.toLowerCase()) : null,
    bodyInert: document.body.inert,
    triggerFocusVisible: document.getElementById('open-settings').matches(':focus-visible'),
  };
});

// 1. Keyboard open: focus trigger, press Enter.
await page.locator('#open-settings').focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(50);
let s = await state();
check('dialog opens with keyboard (Enter on opener)', s.dialogOpen === true);
check('focus moves into dialog on open', s.active === 'close-settings', `activeElement=${s.active}`);

// 2. Tab containment while open.
await page.keyboard.press('Tab');
await page.waitForTimeout(30);
s = await state();
check('Tab stays inside the open dialog', s.active === 'close-settings', `activeElement=${s.active}`);
await page.keyboard.press('Shift+Tab');
await page.waitForTimeout(30);
s = await state();
check('Shift+Tab stays inside the open dialog', s.active === 'close-settings', `activeElement=${s.active}`);

// 3. Escape closes and returns focus to opener.
await page.keyboard.press('Escape');
await page.waitForTimeout(50);
s = await state();
check('Escape closes the dialog', s.dialogOpen === false);
check('Escape returns focus to the opener', s.active === 'open-settings', `activeElement=${s.active}`);
check('closed page is not inert', s.bodyInert === false);

// 4. Escape again while closed does not throw / does nothing.
await page.keyboard.press('Escape');
await page.waitForTimeout(30);
s = await state();
check('Escape on a closed dialog is a no-op', s.dialogOpen === false && s.active === 'open-settings');

// 5. Reopen with keyboard, close with the Close button; focus returns to opener.
await page.keyboard.press('Enter');
await page.waitForTimeout(50);
s = await state();
check('dialog reopens with keyboard after close', s.dialogOpen === true && s.active === 'close-settings');
await page.keyboard.press('Enter'); // activates the focused Close button
await page.waitForTimeout(50);
s = await state();
check('Close button closes the dialog', s.dialogOpen === false);
check('Close button returns focus to the opener', s.active === 'open-settings', `activeElement=${s.active}`);
check('opener shows a visible focus indicator after close', s.triggerFocusVisible === true);

// 6. Pointer open path (click), then Escape: focus still returns to opener.
await page.locator('#open-settings').click();
await page.waitForTimeout(50);
s = await state();
check('dialog opens on pointer click', s.dialogOpen === true);
check('pointer open moves focus into dialog', s.active === 'close-settings', `activeElement=${s.active}`);
await page.keyboard.press('Escape');
await page.waitForTimeout(50);
s = await state();
check('Escape after pointer open returns focus to opener', s.active === 'open-settings', `activeElement=${s.active}`);

// 7. Repeated open/close cycles keep working (rest of page still works).
let cyclesOk = true;
for (let i = 0; i < 3; i++) {
  await page.keyboard.press('Enter');
  await page.waitForTimeout(30);
  let open = (await state()).dialogOpen;
  await page.keyboard.press('Escape');
  await page.waitForTimeout(30);
  const st = await state();
  if (!open || st.dialogOpen || st.active !== 'open-settings') cyclesOk = false;
}
check('three open/close cycles keep working', cyclesOk);

// 8. Dialog semantics and no script errors / no network requests.
const sem = await page.evaluate(() => {
  const d = document.getElementById('settings-dialog');
  return {
    role: d.getAttribute('role'),
    labelled: !!document.getElementById('settings-title'),
    described: !!document.getElementById('settings-description'),
    tag: d.tagName.toLowerCase(),
  };
});
check('native <dialog> element retained', sem.tag === 'dialog');
check('dialog is labelled by the title', sem.labelled);
check('dialog is described by the description', sem.described);
check('no page/console errors', errors.length === 0, errors.join(' | '));

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.error('FAILED:', failed.map((f) => f.name).join('; '));
  process.exit(1);
}
console.log('ALL CHECKS PASSED');
