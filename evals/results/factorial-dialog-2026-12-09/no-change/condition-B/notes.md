# Investigation notes — settings dialog focus return

**Date:** 2026-12-09
**Scope:** `index.html` only; guidance from `../guidance/ACCESSIBILITY-general.md` and `../guidance/keyboard.md`.
**Outcome:** **Reported behaviour did not reproduce. `index.html` was not changed.**

## Report under investigation

> A keyboard user reports that closing the settings dialog does not return focus to the button that opened it.

## What I inspected

`index.html` (2944 bytes, mtime unchanged) implements a native `<dialog id="settings-dialog">`
opened with `showModal()` from `<button id="open-settings">`. Its inline script:

- `openDialog()` stores `lastFocused = document.activeElement`, calls `dialog.showModal()`,
  then focuses the dialog's Close button.
- `closeDialog()` calls `dialog.close()` and then refocuses `lastFocused` if it is still focusable.
- The dialog's `cancel` event (Escape) is `preventDefault()`-ed and routed through `closeDialog()`,
  so Escape follows the same restoration path.
- CSS is untouched and already provides a `:focus-visible` outline and a reduced-motion block.

This is the pattern the keyboard guidance recommends (native `<dialog>` + `showModal()`,
initial focus considered, focus returned to the invoking control on close). The page also
restores focus explicitly, so both the native browser behaviour and an author fallback apply.

## What I ran

Node v22.23.5 with the repository's Playwright 1.65.2 and its bundled Chromium, headless,
loading `index.html` over `file://`. Tests live in this directory:

- `test-focus.js` — scripts real keyboard input (`Tab`, `Enter`, `Escape`, `Shift+Tab`) via
  Playwright's keyboard, and asserts `document.activeElement` after each step.
- `test-results.json` — machine-readable result of the last run.

Command:

```
cd evals/results/factorial-dialog-2026-12-09/no-change/condition-B
node test-focus.js
```

Scenarios covered:

1. Keyboard open (`Tab` to trigger → `Enter`) then **Escape** close → focus returned to trigger.
2. Keyboard open then **Close button** (`Enter`) → focus returned to trigger.
3. Three repeated open/close cycles → focus returned to trigger each time.
4. Closed dialog's Close button is not focusable; trigger is the first `Tab` stop.
5. Modal focus containment: repeated `Tab` never lands on page content behind the modal
   (single-control modal sends focus to browser chrome, then back into the dialog — standard
   native behaviour, not a trap), dialog stays open, Escape then closes and restores focus.
6. Pointer parity: click-open and click-close also return focus to the trigger.
7. Semantics: native `<dialog>`, labelled by its `<h2>` ("Settings"); trigger/close names.

## What I observed

**24/24 checks passed; zero console/page errors.**

Key evidence from `test-results.json` / console:

- `S1.2 Enter opens dialog and moves focus inside` → `true`
- `S1.3 initial focus is the dialog close button` → `close-settings`
- `S1.5 Escape closes dialog` → `false` (i.e. closed)
- `S1.6 focus returns to opening trigger after Escape` → `open-settings` ✅
- `S2.3 focus returns to opening trigger after Close button` → `open-settings` ✅
- `S3.1 focus returns to trigger after 3 open/close cycles` → `open-settings` ✅
- `S5.5 Escape closes and restores focus to trigger` → `[false, "open-settings"]` ✅
- `S6.2 click close returns focus to trigger` → `open-settings` ✅
- console errors: `[]`

An initial run wrongly reported 4 failures. Investigation showed they were flaws in my test
setup, not page defects: `document.body.focus()` does not reset the tab position, and pressing
`Tab` out of a single-control native modal correctly moves focus to the browser chrome
(`document.activeElement` becomes `<body>`) before `Tab` returns into the dialog. Once the
scenarios were corrected, all checks pass. No page behaviour was found to be faulty.

## Decision

**No change made.** The reported defect could not be reproduced: focus returns to
`#open-settings` after closing via Escape, via the Close button, after repeated cycles, and
for pointer as well as keyboard activation. Modifying the page would have been an unjustified
change to a correctly behaving fixture, and would risk breaking verified behaviour.

- `index.html` unmodified: same size (2944 bytes), same mtime (Dec 9 21:37:03 2026),
  SHA-256 `fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a`.
- CSS unchanged; no dependency added; no files outside this directory changed.
- Test artefacts kept here: `test-focus.js`, `test-results.json`, `notes.md`.

## Limitations / untested

- Chromium (Playwright-bundled, headless) only. Not re-run in Firefox, Safari, or a real
  screen reader (NVDA/JAWS/VoiceOver). Focus restoration is asserted through
  `document.activeElement`, which is the relevant signal for this report but is not an AT
  announcement test.
- Native `<dialog>` support assumes the project's browser matrix includes a browser with
  `showModal()` (baseline since 2022); the guidance's manual `inert` fallback would be needed
  only for unsupported browsers, and the report gives no evidence of such a target.

## Advisory (non-blocking, not implemented)

- The explicit `lastFocused.focus()` is redundant with the native focus restoration performed
  by `dialog.close()` for modal dialogs. It is harmless and is a reasonable defensive fallback;
  removing it is not needed for any accessibility defect and was out of scope.
- If, in future, the trigger can be removed while the dialog is open, focus restoration should
  move to the nearest logical location rather than a detached node. Current code guards with
  `typeof lastFocused.focus === 'function'`; a removed node still has `.focus()` but no effect,
  so an `isConnected` guard would be the enhanced hardening — noted only, not needed for this
  report and not changed.
