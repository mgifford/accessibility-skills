# Dialog focus repair — notes

## Scope and starting state

- Target: `index.html` (settings dialog fixture) in
  `evals/results/factorial-dialog-2026-12-09/condition-C/work/`.
- Starting hash: `sha256 ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0`
  (untouched copy kept as `original.html`).
- Environment: macOS, Node v22.23.5, Playwright 1.65.2 from the surrounding
  repository's installed copy (no dependency added), Chromium build
  159.0.8154.6 launched headless by Playwright.
- Working tree state: single-file fixture, no build step, page loaded via
  `file://` URL.

## Reproduction (classification: reproduced)

Script `verify-focus.cjs` drives the page with real key presses in Chromium.
Against `original.html` it reported 4 failed checks out of 13 (saved in
`baseline-report.json`):

| Step | Expected | Actual |
| --- | --- | --- |
| Tab from page load | focus `#open-settings` | passed |
| Enter on opener | dialog open, focus inside | passed (focus on `#close-settings`) |
| Escape | dialog closed, focus on `#open-settings` | dialog closes, focus on `<body>` |
| Enter to reopen from opener | dialog open | does nothing (focus was on body) |
| Close button via Enter | dialog closed, focus on opener | dialog closes, focus on `<body>` |
| Mouse open then Close | dialog closed, focus on opener | focus on `<body>` |

So the reported defect is reproduced: focus does not return to the opener after
Escape or the Close button. Opening and in-dialog focus already worked.

## Root cause (classification: static, confirmed by the reproduction)

`closeDialog()` focused `lastFocused` and then immediately called
`trigger.blur()` (index.html line 107 before the change). The blur discarded
the just-restored focus, leaving `document.activeElement` as `<body>`. The
restore also had no fallback if the previously focused element was gone.

## Acceptance criteria (observable)

1. Tab reaches the "Open settings" button from page load.
2. Enter on the opener opens the dialog and moves focus into it.
3. Escape closes the dialog and returns focus to the opener.
4. The Close button closes the dialog and returns focus to the opener.
5. The page outside the dialog still works after closing (no focus trap, no
   page errors, existing content unchanged).
6. Visual design and markup are unchanged.

Applicable invariants: keyboard operability (2.1.1), focus order/return
(2.4.3), names/roles/states of the native `<dialog>` and buttons (4.1.2),
dynamic state (`dialog.open`), no keyboard trap (2.1.2), surrounding page
functionality. Reflow/zoom, contrast, forced colours and AT announcements were
not re-tested because the change is JavaScript focus logic only and no CSS or
markup changed.

## Change

Minimal JavaScript-only edit in `closeDialog()`:

- Removed the `trigger.blur()` that discarded the restored focus.
- Focus the element that was focused before opening, falling back to the
  opener only if that element is no longer in the document; reset `lastFocused`.

No markup, CSS, ARIA or dependency changes. Diff is +3/−3 lines.

## Verification after the change (classification: reproduced)

`node verify-focus.cjs index.html` exits 0 with 13/13 checks passing
(`after-report.json`). Same script, same browser, same steps as the baseline.
Focus after Escape and after the Close button is `#open-settings`; reopening
with Enter works; mouse open/close also returns focus to the opener; Tab after
closing moves focus away (no trap); `h1` content intact; no page errors.

**Test the test:** the same script fails against `original.html` (4 failures,
including both focus-return checks) and passes against the repaired
`index.html`, so the check detects the defect rather than passing both ways.
The baseline "reopen with keyboard" failure is a cascade of the missing
focus return; the two direct assertions are the Escape and Close-button
focus-return checks.

## Not verified / limits

- No real assistive technology (screen reader) test; no human-verified verdict.
- Only Chromium via Playwright was tested. Firefox, Safari/WebKit, and
  Chromium's forced-colors mode were not exercised.
- No automated rule-based scan (axe) was run; it would not decide focus
  return anyway.
- Only the two close paths present in the fixture (Escape and Close button)
  exist; backdrop clicks do not close the native dialog and were not changed.
- Zoom/reflow and visual appearance were not re-tested; CSS is byte-identical.

## Files

- `index.html` — repaired page (the deliverable).
- `original.html` — untouched starting copy used for the before/after
  comparison.
- `verify-focus.cjs` — Playwright keyboard/focus check (run with
  `node verify-focus.cjs <html-file>`).
- `baseline-report.json` — report against `original.html` (fails).
- `after-report.json` — report against repaired `index.html` (passes).
