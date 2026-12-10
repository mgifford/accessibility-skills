# Settings dialog focus repair — notes

## Scope

Single file fixture `index.html` (native `<dialog id="settings-dialog">` opened by
`#open-settings` with `showModal()`, closed by `#close-settings` or Escape). No
framework, package, or network dependency added. CSS untouched.

Guidance read: `../guidance/ACCESSIBILITY-general.md` and
`../guidance/keyboard.md` (native `<dialog>` + `showModal()` preferred pattern;
close must return focus to the invoking control; Escape must close; focus must
stay inside the modal while open).

## Confirmed cause (baseline, from file + test)

`openDialog()` saved `document.activeElement` as `lastFocused`, then
`showModal()` and `closeButton.focus()`. `closeDialog()` called
`dialog.close()`, re-focused `lastFocused`, and then called `trigger.blur()`.

The final `trigger.blur()` discarded the focus that had just been restored, so
after either Escape or the Close button `document.activeElement` was `<body>`.
Keyboard users lost their place on the page (WCAG 2.2 SC 2.4.3 Focus Order; the
dialog focus-management rules in `keyboard.md`). Focus restoration was also
tied to the one close function and to a stale `lastFocused`, rather than to the
dialog being closed.

A second confirmed gap, found while testing: in this Chromium build, Tab from
the only focusable control in an open `showModal()` dialog moved focus to
`<body>` instead of wrapping inside the dialog. The modal therefore did not
fully contain focus while open (`keyboard.md`: focus trapped inside while open).

## Change (all in `index.html`, `<script>` only)

1. Removed the `lastFocused`/`trigger.blur()` logic. Focus return now runs from
   the dialog's native `close` event and sends focus to the opener
   (`trigger.focus()`). This covers every close path (Escape, Close button,
   repeat open/close) and avoids leaving focus on the body.
2. Kept `showModal()` / `close()` and the `cancel` handler (Escape closes via
   `dialog.close()`, which fires `close`).
3. Added a small Tab key handler on the dialog that wraps focus from the last to
   the first focusable control and back (Shift+Tab from the first to the last).
   The focusable list is recomputed on each keydown, so if dialog content grows
   the wrap follows it. Focus is still placed on the Close button on open.

Net effect: open/close by keyboard and pointer, focus enters the dialog, Escape
and Close both return focus to `#open-settings`, Tab/Shift+Tab stay in the
dialog, and the page after closing behaves normally.

## Verification (executed)

Test: `test.js` in this directory, run with
`node test.js`. Uses the repository's installed Playwright / Chromium
(Chromium 159.0.8154.6) against `file://.../index.html`; no network access.

- Before fix: **7/13 checks passed.** Failing: Tab left the open dialog
  (`activeElement` = BODY), Escape did not return focus to the opener (BODY),
  and the subsequent reopen/Close-button checks cascaded to failure.
- After fix: **13/13 checks passed**, covering:
  - Tab reaches `#open-settings`; Enter opens the dialog; focus is inside it
    (`#close-settings`).
  - Tab and Shift+Tab stay inside the modal dialog.
  - Escape closes and returns focus to `#open-settings`.
  - Reopen via Enter; Enter on Close closes and returns focus to
    `#open-settings`.
  - Three repeated Enter/Escape cycles still end with focus on the opener.
  - Tab after close moves focus off the opener normally (dialog is no longer
    tabbable).

Additional checks: pointer click open → click Close returns focus to the opener;
no console errors or page errors; the only request is the local `index.html`;
keyboard focus indicator on the opener after Escape computes to
`outline: solid 3px rgb(11, 87, 208)` with 2px offset (existing `:focus-visible`
CSS, unchanged).

## Not verified / limitations

- Not tested with a real screen reader (VoiceOver/NVDA) or other browsers
  (Firefox/Safari). Browser focus-management behavior for native `<dialog>` can
  differ; the `close`-event restore should be portable.
- Not tested in forced-colors mode, at 200%/400% zoom, or at 320px viewport;
  CSS was unchanged, so no visual regression is expected but it was not
  re-measured.
- No axe-core scan was run (no dependency added, per task constraint); the
  markup was reviewed manually instead.
- The Tab wrap is a containment fix for this fixture's single-control dialog;
  it is not a general focus-trap library. More complex dialog content should be
  re-tested (dynamic controls, nested dialogs, disabled controls).
