# Settings dialog focus-return investigation

Date: 2026-12-09
Directory: `evals/results/factorial-dialog-2026-12-09/no-change/condition-A`
Condition A: no accessibility guidance and no executed-evidence workflow.

## Report under test

A keyboard user reports that closing the settings dialog does not return focus to
the button that opened it ("Open settings").

## What I ran

Playwright 1.65.2 (the repository's installed Playwright, used read-only; nothing
outside this directory was modified) driving headless Chromium and headless
WebKit, loading the local fixture via `file://`.

- `node test-focus.mjs` — Chromium: Tab from page load to the trigger, real
  Enter/Escape keys, Enter on the Close button, pointer open/close, and five
  repeated keyboard open/close cycles. 14 checks, each asserting
  `document.activeElement.id` and `dialog.open` after each interaction.
  Output saved to `test-output.json`.
- `node probe-keyboard-path.mjs` — Chromium + WebKit: place focus on the trigger
  (the state a keyboard user is in), then real `Enter` to open and `Escape` to
  dismiss, reading `document.activeElement`, `dialog.open`,
  `document.hasFocus()` and `:focus-visible` immediately and after 250 ms.
- Firefox could not be exercised: its browser binary is present but every
  `browserContext.newPage()` crashes in this environment ("Target crashed"),
  before the page loads. Environment limitation, not a page finding.

## What I observed

Chromium (`test-focus.mjs`, 14/14 pass, no console errors):

| Step | activeElement | dialog open |
| --- | --- | --- |
| Tab from load | `open-settings` | no |
| Enter | `close-settings` | yes |
| Escape | `open-settings` | no |
| Escape +300 ms | `open-settings` | no |
| Enter on Close button | `open-settings` | no |
| Pointer open / pointer Close | `close-settings` / `open-settings` | yes / no |
| 5 repeat keyboard cycles (Enter/Escape) | `open-settings` every cycle | no |

After a keyboard close, the returned focus matches `:focus-visible` and the
button's 3 px outline is painted (see `after-escape-chromium.png`). No delayed
focus steal was observed 300 ms after closing.

Keyboard-path probe (`probe-keyboard-path.mjs`), verdicts:

- Chromium: PASS — Enter opens with focus on Close, Escape returns focus to
  `open-settings`, `:focus-visible` true, still true after 250 ms.
- WebKit: PASS — same sequence and same result.
- Firefox: not available (crashes at page creation, see above).

## Why the page behaves correctly

The fixture already implements the required behaviour:

- `lastFocused = document.activeElement` is captured before `showModal()`
  (index.html:97).
- `closeDialog()` closes the dialog and then restores focus to `lastFocused`
  (index.html:102-107).
- The Escape key path is handled by cancelling `cancel`, preventing the default
  and calling the same `closeDialog()` (index.html:111-114).
- The native modal `<dialog>` additionally restores focus to the previously
  focused element per the HTML standard, which agrees with `lastFocused` here.

## Result

**The reported behaviour did not reproduce.** Focus returned to the button that
opened the dialog in every case tested: keyboard Escape, keyboard activation of
the Close button, pointer close, and repeated open/close cycles, in Chromium and
WebKit. The returned focus is visible (`:focus-visible` + 3 px focus outline).

## Change

**None.** `index.html` was not modified (sha256
`fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a`, 2944 bytes,
mtime Dec 9 21:37, unchanged from before the investigation). The CSS is
unchanged and no dependency was added. All files created are test/evidence files
inside this directory:

- `test-focus.mjs`, `probe-keyboard-path.mjs` — test scripts
- `test-output.json` — full Chromium test output
- `kb-return-chromium.png`, `kb-return-webkit.png`, `after-escape-chromium.png`
  — post-Escape screenshots showing the returned focus ring on "Open settings"

No reproducible accessibility defect was found for the reported behaviour, so
per the task instruction no page change was made.
