# Notes: settings dialog keyboard focus repair

## What was wrong

`index.html` already used a native `<dialog>` + `showModal()` (the right base
pattern), but its close path destroyed the restored focus:

1. `closeDialog()` called `dialog.close()`, then `lastFocused.focus()`, and then
   `trigger.blur()` as the final statement. That last call removed focus from the
   opener straight after restoring it, so focus fell to `<body>` and the keyboard
   user lost their place (WCAG 2.4.3 Focus Order / 2.4.7 Focus Visible effect).
2. Focus restoration was only implemented for the explicit close paths
   (Close button click, intercepted `cancel`). Because `cancel` was
   `preventDefault()`-ed and handled separately, there was more custom logic
   than needed for a native dialog.
3. While the modal was open, Tab from the single focusable child (Close) moved
   focus to the document body in Chromium, so the visible focus indicator
   disappeared for a keypress even though the page outside was inert.

## What I changed (only `index.html`; CSS and markup layout untouched)

- Removed `trigger.blur()`. Focus is no longer cleared after it is restored.
- Store the opener as `opener` on open, falling back to the trigger when
  `document.activeElement` is `<body>`.
- Restore focus from the dialog's own `close` event, so **every** close path
  converges: the Close button (Enter/Space/click), Escape (native `cancel` →
  close), and any future programmatic `dialog.close()`. Focus goes to the
  opener when it is still connected, otherwise to the trigger.
- Removed the custom `cancel` interceptor and let the native dialog handle
  Escape, per `keyboard.md` ("Preferred approach: native `<dialog>` with
  `showModal()`"). `showModal()` still provides the inert page, Escape, and
  focus containment.
- Added a small Tab/Shift+Tab boundary wrap on the dialog: when focus is on the
  last (or, Shift+Tab, the first) focusable inside the dialog, focus wraps
  inside instead of moving to `<body>`. This exists only because Chromium can
  move focus to the document body when a modal dialog has a single focusable
  child; it does not add `aria-modal` or replace native modal behaviour.
- Added `aria-describedby="settings-description"` to the dialog so its
  description is announced with the title (`aria-labelledby` was already
  present). No visual change.

No framework, package, or network dependency was added. `index.html` remains a
single self-contained file with inline CSS/JS.

## How it was verified

`test-focus.cjs` (kept in this directory) drives the page with Playwright
1.65.2 / bundled Chromium in headless mode from `file://`:

```
NODE_PATH=$REPO/node_modules node test-focus.cjs
```

Result: **11/11 checks passed**, exit code 0.

- Tab reaches "Open settings" from the top of the page.
- Enter opens the dialog; focus is on "Close" inside the dialog.
- Four alternating Tab / Shift+Tab presses keep focus inside the dialog
  (`activeElement` stays the Close button; never `<body>`).
- Escape closes the dialog and focus returns to "Open settings".
- Close button activated with Enter returns focus to the opener.
- Close button activated with Space returns focus to the opener.
- Pointer open + pointer close returns focus to the opener.
- After closing, Tab and Shift+Tab still move through the page normally (the
  rest of the page is not trapped or left in a broken tab order).
- Two extra open/Escape cycles keep restoring focus to the opener.
- No page errors or console errors.

Additional spot checks:

- After Escape-close and after pointer-close, the opener matches
  `:focus-visible` and its computed outline is the existing `3px solid`
  `button:focus-visible` style, so the indicator is visible after restoration.
- The page still renders with the original CSS; only the changes listed above
  were made (verified by reading the final file).

## What I could not verify (honest limitations)

- **Firefox**: the bundled Playwright Firefox crashed at launch in this
  environment (`browser.newPage: Target crashed`), so it was not tested.
- **WebKit**: launched, but under Playwright's Safari-like default, Tab does not
  move to `<button>`s, so my keyboard-only script could not reach the opener in
  that engine (the dialog therefore never opened there). I did not add a
  WebKit-specific tabbing workaround, and I did not verify WebKit's native
  dialog focus restoration.
- **No real assistive technology**: focus behaviour was measured through
  `document.activeElement`, not a screen reader; announcement of the dialog
  title/description and the escape/close experience for AT users are unverified.
- **Not tested**: forced-colors/high-contrast mode, 200% zoom/reflow, touch
  behaviour of the close control, and stacked/nested dialogs.
- No automated axe-core scan was run (no dependency was added, per the
  constraint).
