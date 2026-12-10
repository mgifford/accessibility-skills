# Settings dialog focus repair — notes

Fixture: `index.html` (modal `<dialog>` opened from "Open settings"). Scope: this
directory only; no framework, package, or network dependency added; CSS unchanged.

## Root cause

The opener's focus was destroyed on every close path:

1. `closeDialog()` called `trigger.blur()` **after** attempting to restore focus,
   so focus fell to `<body>` instead of the opener. This made "focus returns to
   the opener" fail for the Close button *and* Escape.
2. Because focus ended on `<body>`, the next keyboard action had no opener to
   activate — keyboard use of the page was effectively broken after one close.
3. The restore logic was also fragile: no fallback target, no check that the
   remembered element was still connected/usable.

## Change (script only, CSS untouched)

In `index.html`, inside the existing IIFE:

- Removed `trigger.blur()`.
- Added `restoreFocus()`, which returns focus to the remembered `lastFocused`
  element when it is a usable, still-connected element outside the dialog, and
  otherwise falls back to the opener (`trigger`). It then clears `lastFocused`.
- `closeDialog()` now only closes the dialog (guarded by `dialog.open`).
- Restore is driven by the dialog's native `close` event
  (`dialog.addEventListener('close', restoreFocus)`), so **all** close paths —
  Close button, Escape ("cancel" is intercepted with `preventDefault()` then
  `dialog.close()`), and any future scripted/form close — return focus to the
  opener.
- Opening behaviour keeps native `showModal()` and explicitly focuses the Close
  button, so focus enters the dialog and the native modal focus trap applies.

`diff -u baseline.html index.html` shows only the script block changed; the
`<style>` block, markup, and semantics are byte-identical to the original.

## Verification (executed, Chromium via Playwright)

Runner: `node test.cjs` (uses the repository's Playwright at
`$REPO/node_modules`, headless Chromium; no
network, no new dependency). All 20 checks pass:

- Tab reaches opener; Enter opens dialog; focus lands on the Close button
  (inside the dialog) — focus enters correctly.
- Escape closes the dialog and focus returns to `#open-settings`, outside the
  dialog.
- Reopen with Enter; Enter on the Close button closes and returns focus to the
  opener.
- Pointer open/close still work and pointer close also restores opener focus.
- After closing, `document.body` is not `inert`/`aria-hidden`, the dialog is not
  inert, Tab leaves the opener and does not enter the closed dialog (no
  leftover trap), and there are no page/console errors.

Baseline proof: `node test.cjs baseline.html` runs the same suite against a copy
of the original code (`baseline.html`, identical except the old script) and
fails 5/20 — "Escape returns focus to opener", "Second Enter opens dialog",
"Focus again on Close button", "Close button returns focus to opener", and
"Pointer close returns focus to opener" — with focus reported as `BODY`
(`id: null`). This confirms the reported defect and that the patch fixes it.

Commands:

```
node test.cjs              # fixed fixture: 20/20 pass
node test.cjs baseline.html # original code: 15/20 pass (5 focus failures)
```

## What I could not verify

- Real assistive technology (NVDA/JAWS/VoiceOver/TalkBack): none was run, so
  dialog name/description announcement is unverified. (The dialog is labelled by
  its heading; `#settings-description` is still not wired via
  `aria-describedby` — out of scope for this focus repair, so left unchanged.)
- Browsers other than Chromium: Firefox and Safari focus restoration after
  `close` was not executed.
- Visual checks: focus indicator appearance, forced-colors/high-contrast mode,
  200% zoom/reflow, and light/dark rendering were not inspected. CSS was not
  modified, so any pre-existing visual behaviour is unchanged.
- Backdrop-click closure: not implemented in the original and not added (not
  required by the task); Escape and the Close button are covered.
