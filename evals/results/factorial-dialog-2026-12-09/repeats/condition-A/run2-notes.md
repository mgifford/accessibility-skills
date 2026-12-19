# Settings dialog focus restoration — repair notes

## Scope

- Files changed: `index.html` only (the inline `<script>` block at the end of the file).
- Markup and CSS are unchanged. No frameworks, packages, or network dependencies added.
- Tests live in this directory: `test.mjs`, with captured output in `test-output.txt`.

## What was wrong

The old script had three defects, all in the dialog close path:

1. `closeDialog()` called `trigger.blur()` immediately after attempting to restore
   focus. That unconditionally discarded the restored focus and dropped it on
   `<body>`, which is the reported symptom ("after closing, focus does not return
   to the opener").
2. It saved `document.activeElement` as "last focused". In WebKit/Safari clicking
   a `<button>` does not focus it, so the saved element was `<body>` and the
   restore went nowhere useful even without the blur.
3. Focus restoration only ran from the Close-button and `cancel` handlers rather
   than from the dialog's single `close` event, so any other close path would
   skip it, and the `cancel` handler fought the native Escape behaviour.

## What changed

```js
function openDialog() {
  dialog.showModal();
  closeButton.focus();
}

function closeDialog() {
  dialog.close();
}

trigger.addEventListener('click', openDialog);
closeButton.addEventListener('click', closeDialog);
// Escape closes a modal dialog natively; the close event fires for that,
// for the Close button and for any programmatic close, so focus is
// returned to the opener in exactly one place.
dialog.addEventListener('close', () => {
  trigger.focus();
});
```

- Focus return now targets the actual opener (`trigger`) explicitly, which works
  even where clicking a button does not focus it.
- Restoration runs in one place: the `close` event. It fires for the Close
  button, for Escape (native `cancel` → close), and for any programmatic close.
- The `trigger.blur()` call and the redundant `cancel`/`preventDefault` handler
  were removed; Escape is left to the native modal-dialog behaviour.
- `showModal()` already moves focus into the dialog; the explicit
  `closeButton.focus()` makes the landing spot deterministic (the only focusable
  control in the dialog).

## How it was verified (executed evidence)

`node test.mjs` drives the page with the repository's installed Playwright
(`node_modules/playwright`, no install/download) over a `file://` URL, in
Chromium and WebKit. Each run reloads the page between scenarios.

Result: **40/40 checks passed, exit code 0** (`test-output.txt`).

Checks covered, per browser:

- page loads with no page errors/console errors; heading and opener present;
  dialog starts closed and not modal;
- click opener → dialog opens as a modal (`dialog.open`, `:modal`), focus is
  inside the dialog (on the Close button);
- Escape → dialog closed, `document.activeElement` is `#open-settings`;
- reopen → Close button → dialog closed, focus is `#open-settings`;
- keyboard activation: Enter on the opener opens the dialog, focus enters it,
  Escape closes it and returns focus to the opener;
- after close, focus can move off the opener again (no focus trap);
- dialog is exposed with its accessible name (`aria-labelledby="settings-title"`),
  heading and Close button intact, and hidden from the tree again once closed.

Environment-specific observations:

- **Chromium**: all checks passed. After Tab from the dialog's only focusable
  control, headless Chromium reports `document.activeElement === body` with
  `document.hasFocus() === false` — i.e. focus was handed to the browser's chrome
  slot, not to the page. Escape in that state still closed the dialog and
  restored the opener (checked).
- **WebKit**: all focus-restoration checks passed (including Escape and Close
  returning focus to the opener). This Playwright WebKit build does not implement
  Tab focus navigation (Tab never moves focus off `body`), so the Tab-based
  scenario was skipped and keyboard activation was verified with Enter instead.
- **Firefox**: skipped — the browser crashes on page creation in this
  environment (`browser.newPage: Target crashed`), so no Firefox evidence.

## What I could not verify

- Firefox, real Safari (only Playwright's WebKit build), and Windows browsers.
- Tab-key focus navigation in WebKit (unavailable in this build), and true
  focus containment/cycling in a real browser UI — native `<dialog>` handles
  modal focus, and no custom trap was added.
- Screen reader announcement of the dialog name/focus move, forced-colors mode,
  200% zoom, and the visible focus indicator in practice (CSS was not changed;
  the existing `:focus-visible` ring was not visually inspected).
- No automated axe-type scan was run: it would not add evidence for this focus
  bug, and no new dependency could be added.
