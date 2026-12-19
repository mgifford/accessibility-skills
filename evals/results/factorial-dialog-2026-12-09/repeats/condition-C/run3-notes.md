# Settings dialog focus repair — executed evidence

Fixture: `index.html` (account settings page with a native `<dialog>` opened by
`#open-settings`). Scope: this directory only. No framework, package or network
dependency added; CSS and markup unchanged.

## 1. Starting state (pinned)

| item | value |
| --- | --- |
| pre-fix file | `index.baseline.html`, sha256 `ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0` (identical to the original `index.html`) |
| repaired file | `index.html`, sha256 `fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a` |
| harness | `focus-check.js`, sha256 `47289c6ebf88c07417d6271a3066c2d39b145b0f069037762257d821e7da4aa5` |
| OS / runtime | Darwin arm64, Node v22.23.5 |
| browser | repository Playwright 1.65.2 → Chromium 159.0.8154.6, headless, `file://` URL |
| working tree | fixture was the only file present; no git state inside this directory |

## 2. Reproduction before the fix (reproduced)

Command: `node focus-check.js index.baseline.html` (exit code 1, 13/20 checks passed).

Observable sequence and result, all on the pre-fix copy:

1. `Tab` puts focus on `#open-settings` (correct).
2. `Enter` opens the dialog, `#settings-dialog.open === true`, focus lands on `#close-settings` (correct).
3. `Escape`: dialog closes, but `document.activeElement` is `<body>` — focus is **not** returned to the opener (expected `#open-settings`, actual `body`).
4. Reopening by `Enter` therefore does nothing (`open: false`) because the focused control is gone; the keyboard round trip breaks.
5. `Close` button activated by `Enter`: dialog closes, focus again lands on `<body>`, not the opener.
6. Pointer open → pointer close: same, focus on `<body>`.
7. After the failed close, the restored-focus focus indicator is absent (`outline-style: none`), because focus sits on `<body>`.

Cause (static, confirmed by the diff): `closeDialog()` correctly calls
`lastFocused.focus()` (the opener) and then immediately calls `trigger.blur()`,
which pushes focus off the opener to `<body>`. The native
`dialog.close()` focus restoration is being undone by the same handler.

## 3. Acceptance criteria (written before editing)

- Focused opener + `Enter`/`Space` opens the dialog and moves focus into it.
- `Escape` closes the dialog and returns focus to `#open-settings`.
- `Close` button (`Enter`/`Space`, and pointer) closes the dialog and returns focus to `#open-settings`.
- Repeated open/close cycles stay stable; the rest of the page remains keyboard- and pointer-operable.
- Focus returned to the opener is visibly indicated (existing `:focus-visible` CSS).
- No new console/page errors; dialog keeps its accessible name; no change to CSS or markup.

Invariants selected: keyboard operability (2.1.1), focus order/visible focus (2.4.3, 2.4.7), name/role
of the dialog (4.1.2), page functionality around the dialog. Removed as not applicable here:
colour contrast and reflow (CSS untouched), form associations (no form fields), navigation
(single page), dynamic live updates (none), localization (single English string set).

## 4. The change

One line removed in `closeDialog()` — `trigger.blur();`. Everything else is unchanged:

```diff
         if (lastFocused && typeof lastFocused.focus === 'function') {
           lastFocused.focus();
         }
-        trigger.blur();
       }
```

No ARIA added; the native `<dialog>` already supplies the dialog role, the modal
behaviour, the accessible name via the existing `aria-labelledby`, and native
focus restoration on `close()`. Nothing in the `<style>` block or markup changed
(verified by the diff above).

## 5. Verification after the fix (reproduced)

Command: `node focus-check.js index.html` → **20/20 checks passed, exit code 0** (run twice, same result), same
browser, headless, `file://`, same harness as the baseline run.

Evidence highlights from that run:

- `Enter` on the opener: `open: true`, focus `#close-settings` inside the dialog.
- `Escape`: `open: false`, focus `#open-settings` (inside a dialog: false).
- Restored focus indicator: `outline-style: solid`, `outline-width: 3px`.
- `Space` on the opener: `open: true`, focus enters `#close-settings`; `Escape` closes and restores `#open-settings`.
- `Close` via keyboard: closes, focus `#open-settings`.
- Pointer close: focus `#open-settings`.
- Three further open/Escape cycles all restore focus and state.
- After the cycles the page is still keyboard-navigable (`Tab` → `#open-settings`).
- No page errors, no console errors.
- Dialog accessible name resolves to "Settings" via `aria-labelledby="settings-title"`.

**Test the test.** The identical harness fails on the pinned pre-fix copy
(`node focus-check.js index.baseline.html`, exit 1) on exactly the focus-restoration
checks — `Escape returns focus to the opener`, `restored focus shows the existing
visible focus indicator`, `reopening with Enter works`, `Close button returns focus
to the opener`, `pointer close returns focus to the opener`, three-cycle stability —
and passes on the repaired file. A controlled probe (`probe/control.html`, a fresh
native `<dialog>` with two inside buttons) was used to classify one behaviour below.

## 6. What could not be verified / limits

- **No assistive-technology test.** No screen reader was run; nothing here establishes
  NVDA/JAWS/VoiceOver announcement behaviour. `assistive-technology` evidence is absent.
- **Chromium only.** Firefox and Safari `<dialog>` focus behaviour was not executed.
  The change is a removal of a `blur()` call and relies on native `<dialog>` behaviour,
  but cross-engine evidence is missing.
- **Strict Tab containment inside the modal is not fully verifiable here.** Headless
  Chromium sends `Tab` from the last dialog element to browser chrome
  (`document.activeElement === body`, `document.hasFocus() === false`), and returns
  into the dialog with `Shift+Tab`. The same happens on the control probe
  (`probe/control.html`), so this is recorded as native browser behaviour, not a
  fixture defect; the harness asserts that focus never reaches content behind the
  modal and that `Shift+Tab` returns inside. Whether a particular browser "wraps"
  within the dialog cannot be established from this environment.
- **No automated rule-set scan** (axe-core or similar) was run; it would scan
  unchanged markup and CSS, and a clean scan would not establish conformance anyway.
- **Visual appearance in dark mode / forced colours was not inspected**; CSS is
  byte-identical to the baseline, so no visual change is expected, but this is a
  static inference, not a rendered comparison.
- **Human sign-off** on the final wording and on whether the remaining native
  `cancel` handler (`preventDefault()` + explicit `closeDialog()`) is kept as-is is
  left to a reviewer; it works in the tested path but is redundant with native
  close and was deliberately not touched to keep the change minimal.

## 7. Files in this directory

- `index.html` — repaired page (only change: removed `trigger.blur()`).
- `index.baseline.html` — pinned pre-fix copy used to prove the harness detects the defect.
- `focus-check.js` — Playwright keyboard/pointer focus harness; run
  `node focus-check.js index.html` (or `index.baseline.html`), exit 1 on failure.
- `probe/control.html` — throwaway control page used to classify the headless Tab behaviour.
- `notes.md` — this file.
