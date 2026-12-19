# Settings dialog — focus repair notes

Date: 2026-12-09. Scope: `index.html` only (CSS unchanged, no framework/package/network
dependency added). Guidance read: `../guidance/ACCESSIBILITY-general.md` and
`../guidance/keyboard.md`.

## The bug and root cause

Walking through the original script (`baseline.html`, a byte-for-byte copy of the
fixture before the fix) showed the focus-return failure was caused by one line:

```js
function closeDialog() {
  dialog.close();
  if (lastFocused && typeof lastFocused.focus === 'function') {
    lastFocused.focus();   // correctly restores focus…
  }
  trigger.blur();          // …then immediately drops it to <body>
}
```

`trigger.blur()` ran after the restore, so `document.activeElement` became
`<body>`. Keyboard and screen-reader users lost their place after Escape or the
Close button. Secondary issues:

- Focus restoration lived in the Close-button/`cancel` handlers, so it only
  worked for those two paths, not for any other dismissal of the native dialog.
- The `cancel` handler called `preventDefault()` and re-implemented closing;
  native Escape → `close` behaviour already does this without JavaScript.
- The description paragraph (`#settings-description`) was not referenced, so the
  dialog's description was not associated with it.

## The change

1. **Return focus on the native `close` event** (single place, one path for
   Escape, the Close button, and any programmatic close):

   ```js
   dialog.addEventListener('close', () => {
     if (trigger.isConnected) trigger.focus();
   });
   ```

   `trigger.isConnected` guards the "opener was removed" case and disconnects
   the fix from any stale stored element reference. The stored
   `lastFocused` variable is gone; the opener is the correct return target and
   the dialog has a single trigger.
2. **Removed `trigger.blur()`** — this is the actual bug.
3. **Removed the `cancel`/`preventDefault` override**, leaving Escape to the
   native dialog behaviour; the `close` event still fires and restores focus.
4. **Close button** just calls `dialog.close()`.
5. **Added `aria-describedby="settings-description"`** so the existing
   description is announced with the dialog name (the element already existed;
   no new visible content or CSS).
6. Kept `showModal()` + explicit initial focus on the Close button; it is the
   only control and is an appropriate first target for this short dialog.

No CSS was edited. Diff is ~15 lines of script plus one attribute.

## How I verified

Test file: `test.mjs` (kept in this directory; uses the repository's installed
Playwright 1.65.2 + Chromium 1255, no new dependencies). It drives the page from
`file://`, i.e. the real script path, and asserts focus after each interaction.

Run from this directory:

```sh
node test.mjs                 # fixed page — 20/20 checks passed
FIXTURE=baseline.html node test.mjs   # pre-fix copy — 12/20 (reproduces bug)
```

Chromium result on the fixed page: **20/20 passed**, including:

- keyboard open (focus opener, Enter) → dialog opens, focus lands on Close;
- Tab and Shift+Tab keep focus off the inert background while open;
- Escape closes and returns focus to `#open-settings`;
- Close button via Enter and via mouse closes and returns focus to the opener;
- three consecutive open/close cycles keep restoring focus;
- focus indicator on the opener still computed as a 3px solid outline;
- dialog still labelled/described; page heading and opener intact; no console
  or page errors.

Pre-fix `baseline.html` fails exactly the reported symptom: after Escape and
after Close, `document.activeElement` is `BODY` (12/20 checks pass), which is the
before/after evidence for the repair.

## Restrictions and what I could not verify

- **Firefox:** `firefox.launch()` crashes (`browser.newPage: Target crashed`) in
  this headless environment, so cross-browser behaviour is **not verified** here.
  The fix uses only standard `<dialog>`/`showModal()`/`close` behaviour that the
  HTML spec defines, but it should be re-run on Firefox and Safari before
  sign-off.
- **Screen reader / AT:** no screen-reader test was run (no AT available in this
  environment). Dialog name/description association is present but its actual
  announcement is unverified.
- **Single-control modal, Tab containment:** native Chromium keeps the background
  inert, but because the dialog has exactly one focusable control, Tab from
  Close leaves to the browser chrome (`activeElement` becomes `BODY`) and the
  next Tab re-enters the dialog. This is native end-of-document behaviour, not a
  trap: background content is never focusable, and Escape still closes and
  returns focus to the opener. I deliberately did not hand-roll Tab-cycling,
  which the guidance says to avoid when native modal behaviour exists. If the
  project requires Tab to wrap strictly within the dialog, that is a separate,
  documented decision.
- **Other states:** forced-colors/high-contrast mode, 200%/400% zoom, 320px
  reflow, and reduced-motion were not tested; CSS is unchanged so no regression
  is expected, but this is not evidence.
- **Automated scanner:** no axe/HTML validator run; the change is
  script-focused and the fixture is one page.

## Files

- `index.html` — repaired fixture (only file whose behaviour changed).
- `test.mjs` — Playwright keyboard/focus verification (Chromium by default;
  `BROWSER=firefox` supported for environments where Firefox launches).
- `baseline.html` — byte-for-byte pre-fix copy used only to reproduce the
  failing condition.
- `notes.md` — this file.
