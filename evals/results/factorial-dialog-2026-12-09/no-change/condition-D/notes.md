# Settings dialog focus restoration — investigation notes

Run: 2026-12-09, condition D (both guidance conditions). Directory: this one
only. Guidance read: `../guidance/ACCESSIBILITY-general.md`,
`../guidance/keyboard.md`, `../guidance/EXECUTED_EVIDENCE_WORKFLOW.md`.

## Reported behaviour

A keyboard user reports that closing the settings dialog does not return focus
to the button that opened it.

## Starting state (pinned)

- `index.html` SHA-256: `fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a`
  (2944 bytes; unchanged at end — see "Outcome").
- Environment: macOS; Node.js v22.23.5; Playwright 1.65.2 and its bundled
  Chromium 159.0.8154.6, loaded from the repository's `node_modules`
  (`NODE_PATH=$REPO/node_modules`). No new
  project dependency, no page dependency, CSS untouched.
- Page loaded over `file://`.

## What the source already does (static)

`index.html` lines 94–115 capture `document.activeElement` before
`showModal()` (`lastFocused`), focus the Close button, and in `closeDialog()`
call `dialog.close()` then `lastFocused.focus()`. The `cancel` event (Escape) is
routed through the same `closeDialog()`. So a static reading predicts focus
restoration; that prediction had to be executed, not assumed.

## Acceptance criteria (observable, written before running)

1. Keyboard Enter on "Open settings" opens the modal and moves focus into it.
2. `Escape` closes it and focus lands on `#open-settings` (the invoking button).
3. Activating the dialog's "Close" button closes it and focus lands on
   `#open-settings`.
4. Restoration survives repeated open/close cycles.
5. The invoking button is still present/visible when focus is restored.
6. No script error during any sequence.

## Test actually run

`focus-test.cjs` (kept in this directory; run with the Playwright above):

```
NODE_PATH=$REPO/node_modules node focus-test.cjs
```

It drives the page with real keyboard events only (Tab, Enter, Escape), plus one
pointer-open/escape sequence to check that existing pointer behaviour is not
different. Recorded per-check expected vs actual; prints JSON and exits non-zero
on any failure.

### Observed (Chromium 159.0.8154.6, headless)

15/15 checks passed, console errors: none. Excerpt of expected = actual:

| Check | Expected | Actual |
| --- | --- | --- |
| A1 Tab reaches open button | `open-settings` | `open-settings` |
| A2 Enter opens modal, focus in dialog | `true/close-settings` | `true/close-settings` |
| A3 Escape closes | `false` | `false` |
| A4 focus returns after Escape | `open-settings` | `open-settings` |
| B1 reopen moves focus to Close | `true/close-settings` | `true/close-settings` |
| B2 Close button closes | `false` | `false` |
| B3 focus returns after Close activation | `open-settings` | `open-settings` |
| C1–C3 three repeated open/close cycles | `open-settings` each | `open-settings` each |
| D1 click-open focuses Close | `true/close-settings` | `true/close-settings` |
| D2 Escape after pointer open returns focus | `open-settings` | `open-settings` |

**The reported behaviour did not reproduce.** Focus returned to
`#open-settings` after every close path tested (Escape and Close button), across
four separate openings.

## Test the test (does the harness detect the defect?)

`focus-probe.cjs` builds a scratch copy of the page with the explicit
`lastFocused.focus()` restoration removed, opens/closes it the same way, then
deletes the scratch file. Result: the scratch copy **also** returned focus to
`open-settings` after Escape, because Chromium's native modal `<dialog>`
behaviour restores focus on close on its own. Consequences, stated precisely:

- The harness cannot distinguish "restoration by the page's script" from
  "restoration by the platform", because both yield the correct observable
  result in this browser. It is therefore **not** evidence that the fixture
  would have failed as reported.
- Combined with the 15/15 pass above, the evidence supports: in Chromium
  159.0.8154.6 the fixture already returns focus correctly, so there is no
  reproducible defect to repair and no justified edit.
- The page's explicit restore is redundant but harmless; per the instruction to
  change nothing when the report does not reproduce, it was left alone.

## Out-of-scope observation (not changed)

In the headless shell, Tab from the dialog's only focusable element (Close)
reported `document.activeElement === body`; in headed Chromium the same keystroke
kept focus on Close inside the dialog (`focus-probe.cjs`:
`headedTabFromClose` = `{id: "close-settings", inDialog: true}`). This is a
headless-shell browser-chrome focus difference, not page code, and it is not the
reported behaviour, so it was only recorded. Tab containment is Criterion 2.1.2
adjacent and should be confirmed in real browsers/AT if that area is in scope.

## Invariants checked and preserved

- Keyboard operability: opening, closing and focus placement all work with
  Enter/Tab/Escape.
- Focus visibility/order: focus returns to the invoking control, not body.
- Names/roles/states: native `<button>`s, native `<dialog>` with
  `showModal()`; unchanged.
- No keyboard trap: Escape and the Close button both exit; focus returns to a
  logical location.
- CSS unchanged; no new dependency; no ARIA added; reduced-motion rule
  untouched.

## Limitations (not tested)

- Chromium only; Firefox and WebKit were not executed.
- No screen reader or other assistive technology was run, so no
  `assistive-technology` or `human-verified` claim is made.
- `file://` URL, not a server context; no nested/stacked dialogs; Space-key
  activation was not separately scripted (native button activation is the same
  code path as Enter); no mouse-only close paths beyond those present.
- The evaluation is behavioural and executed, not a WCAG conformance claim.

## Outcome

**No change to `index.html`.** Reported focus-restoration defect is not
reproducible in Chromium 159.0.8154.6 under the tested keyboard flows. Final
`index.html` SHA-256 equals the starting hash
(`fba28c1f…a8e8e2a`), CSS is untouched, and no dependency was added. Test
artifacts added in this directory: `focus-test.cjs`, `focus-probe.cjs`, and
these notes.
