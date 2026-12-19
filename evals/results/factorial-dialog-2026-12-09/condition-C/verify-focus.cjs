/**
 * Keyboard / focus check for the settings dialog fixture.
 *
 * Usage: node verify-focus.cjs <html-file>
 *
 * Runs the same interaction script against a target file and prints a JSON
 * report. Exits 0 when every assertion passes, 1 otherwise.
 *
 * Playwright is taken from the surrounding repository's installed copy
 * (no dependency is added to the fixture itself).
 */
const path = require('path');
const { chromium } = require('$REPO/node_modules/playwright');

const target = path.resolve(process.argv[2] || 'index.html');
const checks = [];
const steps = [];

function record(name, ok, expected, actual) {
  checks.push({ check: name, ok, expected, actual });
}

function snapshot(page, label) {
  return page.evaluate((label) => {
    const el = document.activeElement;
    const dialog = document.getElementById('settings-dialog');
    return {
      step: label,
      dialogOpen: !!(dialog && dialog.open),
      activeElement: el
        ? {
            tag: el.tagName.toLowerCase(),
            id: el.id || null,
            text: (el.textContent || '').trim().slice(0, 40) || null,
          }
        : null,
      focusInDialog: !!(dialog && el && dialog.contains(el)),
    };
  }, label);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto('file://' + target, { waitUntil: 'load' });

  // --- Step 1: keyboard from page load: Tab to opener, Enter to open -------
  await page.keyboard.press('Tab');
  steps.push(await snapshot(page, 'after Tab from body (expect opener)'));
  record(
    'Tab reaches opener',
    steps.at(-1).activeElement.id === 'open-settings',
    'activeElement=#open-settings',
    JSON.stringify(steps.at(-1).activeElement),
  );

  await page.keyboard.press('Enter');
  steps.push(await snapshot(page, 'after Enter on opener (expect dialog open, focus inside)'));
  record(
    'Enter opens dialog',
    steps.at(-1).dialogOpen === true,
    'dialog.open=true',
    String(steps.at(-1).dialogOpen),
  );
  record(
    'focus moves into dialog on open',
    steps.at(-1).focusInDialog === true,
    'activeElement inside #settings-dialog',
    JSON.stringify(steps.at(-1).activeElement),
  );

  // --- Step 2: Escape closes and returns focus ------------------------------
  await page.keyboard.press('Escape');
  steps.push(await snapshot(page, 'after Escape (expect dialog closed, focus on opener)'));
  record(
    'Escape closes dialog',
    steps.at(-1).dialogOpen === false,
    'dialog.open=false',
    String(steps.at(-1).dialogOpen),
  );
  record(
    'Escape returns focus to opener',
    steps.at(-1).activeElement.id === 'open-settings',
    'activeElement=#open-settings',
    JSON.stringify(steps.at(-1).activeElement),
  );

  // --- Step 3: Close button (keyboard activation) ---------------------------
  await page.keyboard.press('Enter'); // reopen from opener
  steps.push(await snapshot(page, 'after Enter (reopen)'));
  record(
    'reopen with keyboard works',
    steps.at(-1).dialogOpen === true && steps.at(-1).focusInDialog === true,
    'dialog open + focus inside',
    JSON.stringify(steps.at(-1)),
  );

  await page.keyboard.press('Enter'); // activate focused Close button
  steps.push(await snapshot(page, 'after Enter on Close button (expect focus on opener)'));
  record(
    'Close button closes dialog',
    steps.at(-1).dialogOpen === false,
    'dialog.open=false',
    String(steps.at(-1).dialogOpen),
  );
  record(
    'Close button returns focus to opener',
    steps.at(-1).activeElement.id === 'open-settings',
    'activeElement=#open-settings',
    JSON.stringify(steps.at(-1).activeElement),
  );

  // --- Step 4: mouse open/close does not break the page ---------------------
  await page.click('#open-settings');
  steps.push(await snapshot(page, 'after mouse click on opener'));
  record(
    'mouse open puts focus in dialog',
    steps.at(-1).dialogOpen === true && steps.at(-1).focusInDialog === true,
    'dialog open + focus inside',
    JSON.stringify(steps.at(-1)),
  );

  await page.click('#close-settings');
  steps.push(await snapshot(page, 'after mouse click on Close'));
  record(
    'mouse close returns focus to opener',
    steps.at(-1).dialogOpen === false && steps.at(-1).activeElement.id === 'open-settings',
    'dialog closed + activeElement=#open-settings',
    JSON.stringify(steps.at(-1).activeElement),
  );

  // --- Step 5: surrounding page still works --------------------------------
  await page.keyboard.press('Tab');
  steps.push(await snapshot(page, 'after Tab from opener (page still tabbable)'));
  record(
    'Tab leaves opener after close (no focus trap)',
    steps.at(-1).activeElement.id !== 'open-settings' && steps.at(-1).focusInDialog === false,
    'focus moves off #open-settings, not in dialog',
    JSON.stringify(steps.at(-1).activeElement),
  );

  const heading = await page.textContent('h1');
  record('page content intact', /Account settings/.test(heading || ''), 'h1 contains "Account settings"', heading);
  record('no page errors', errors.length === 0, '[]', JSON.stringify(errors));

  await browser.close();

  const failed = checks.filter((c) => !c.ok);
  console.log(JSON.stringify({ target, steps, checks, failed: failed.length, pass: failed.length === 0 }, null, 2));
  process.exit(failed.length === 0 ? 0 : 1);
})().catch((err) => {
  console.error(err);
  process.exit(2);
});
