# Repair notes — settings dialog focus return

## Starting state (pinned before editing)

- Target file: `index.html`, original SHA-256
  `ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0`.
  A byte-identical copy is kept as `index.before.html` so the same check can be
  run against the defective page after the repair.
- Environment: macOS (Darwin), Node.js `v22.23.5`, Playwright from the
  surrounding repository (`$REPO/node_modules/playwright`),
  launched Chromium `v159.0.8154.6`, headless, page loaded from
  `file://…/work/index.html`. No package, framework or network dependency was
  added; the harness is a plain CommonJS script.
- Repaired file SHA-256 after the change:
  `788c1abb8c3d1ab8bfc7a42049bec2f9ca41245ebe01ea07e0f1bd0ab5dc706e`.

## Problem reproduced (reproduced, Chromium 159 headless)

Interaction: Tab to “Open settings” → Enter opens the dialog (focus lands on
“Close”) → Escape, or Enter/Space on “Close”.

- Expected: dialog closes and focus returns to the “Open settings” button.
- Actual: dialog closes, but focus is left on `document.body`; the opener is
  not focused. Pressing Enter afterwards does nothing because the opener no
  longer has focus.

Cause (static + reproduced): `closeDialog()` focused the remembered element and
then called `trigger.blur()`, which removed focus again and dropped it to the
body. The Escape path also pre-empted native `cancel` handling with
`preventDefault()` and a hand-rolled close, duplicating the close logic.

## Acceptance criteria (observable)

1. The opener is reachable by Tab and opens the dialog with Enter and Space.
2. Focus moves into the dialog on open (here: the Close control).
3. Escape closes the dialog and returns focus to the opener.
4. Activating the Close button (keyboard or pointer) closes the dialog and
   returns focus to the opener.
5. While the modal is open, focus never reaches background page content
   (the rest of the document is inert via native `showModal()`).
6. The page keeps working: repeated open/close cycles, rest of page intact,
   no page errors; focus indicator still visible; visual design unchanged.

## Change (smallest repair, native behaviour first)

`index.html` only; CSS and visual markup untouched.

- Replaced the manual `cancel` interception with the native Escape behaviour
  (browser closes the modal dialog) and moved focus restoration into a single
  `close` listener, which fires for the Close button, native Escape, and
  programmatic `close()`.
- Removed the `trigger.blur()` call that discarded the restored focus.
- Restore target falls back to the opener (`trigger`) when the remembered
  element is `document.body`, disconnected, or not focusable — this also covers
  browsers that do not focus a button on pointer click.
- Kept initial focus on the Close button (short dialog with one action), and
  added `aria-describedby="settings-description"` to the dialog so its
  description is programmatically associated (non-visual, no layout change).

## Verification (executed evidence)

Harness: `verify-dialog-focus.cjs` (kept in this directory). It loads the page
via `file://`, drives real keyboard events (Tab, Enter, Space, Escape), checks
`document.activeElement` / `dialog.open` / page errors, and exits non-zero on
failure. Usage: `node verify-dialog-focus.cjs [path-to-html]`.

Test-the-test — same script, same environment, two files:

| Target | Result |
| --- | --- |
| `index.before.html` (defective) | 17/23 checks passed, exit 1 |
| `index.html` (repaired) | 23/23 checks passed, exit 0 |

Failing checks on the defective page were exactly the reported behaviour:

```
FAIL  Escape returns focus to the opener          [activeElement = body]
FAIL  Opener still works after Escape close
FAIL  Focus moves into the dialog on reopen       [activeElement = body]
FAIL  Close button returns focus to the opener    [activeElement = body]
FAIL  Pointer close returns focus to the opener   [activeElement = body]
FAIL  Close via Space returns focus to the opener [activeElement = body]
```

Passing after the repair include: Tab reaches the opener; Enter and Space open
the dialog; focus moves into the dialog on open; Escape closes and returns focus
to the opener; Close button closes and returns focus (Enter, Space and pointer);
opener still works after closing; background content is never focused while the
dialog is open; closed dialog is not in the tab order; rest of page intact; no
page errors; opener focus indicator is `:focus-visible` with a 3px solid outline.

Observation recorded honestly: in headless Chromium, forward-Tab from the last
focusable control in a `showModal()` dialog passes focus to browser chrome
(`document.activeElement` becomes `body`, `document.hasFocus()` is `false`) and
the next Tab returns into the dialog. That is browser-chrome focus, not page
content; the harness therefore asserts that the background `<main>`/opener is
never focused while the dialog is open, rather than requiring the literal
activeElement to stay inside the dialog. No custom focus-trap code was added.

## What I could not verify / limitations

- Only Chromium 159 headless was executed. No Firefox, Safari, or real
  (headed) browser was tested; headed Chrome may show the address bar during
  the wrap described above.
- No screen reader or other assistive technology was run, so announcement of
  the dialog name/description and focus restoration with AT is not verified.
- Not tested at zoom/reflow, in forced-colors/high-contrast mode, or with the
  OS reduced-motion preference. (CSS was not modified; the existing rules were
  retained.)
- This is behavioral evidence for the stated interactions, not a WCAG
  conformance claim. No human review has been recorded.
