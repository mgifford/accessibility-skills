# Settings dialog — focus return repair (executed-evidence run, condition C)

## 1. Pinned starting state

- Fixture: `index.html` in this directory.
- Original `index.html` SHA-256: `ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0`
  (reconstructed byte-identically later for the test-the-test step; see §5).
- Repository revision at start: `e3ff9334de34491353a2f76afde7d138e0a22b83`
  (the fixture itself is not part of the tracked repository state at the start).
- Environment: macOS, Node v22.23.5, Playwright 1.65.2, Chromium
  159.0.8154.6 headless, page loaded from `file://`.
- Nothing outside this directory and `../guidance/` was read or modified, other
  than loading the repository's Playwright package from the repo `node_modules`
  (explicitly permitted for this run).

## 2. Reproduction (before any edit)

Interaction: load page → Tab to `Open settings` → Enter → Escape (or activate
`Close`). Expected: dialog closes and keyboard focus returns to `Open settings`.
Observed: the dialog closes but `document.activeElement` is `body`; the opener
never regains focus. Reproduced with `verify-focus.cjs` on the pinned file
(exit 1, 8/14 checks passing; the 6 failures were all focus-return assertions,
e.g. `Escape returns focus to the opener [activeElement=body]`).

Cause (static, confirmed by the executed check): `closeDialog()` restored focus
to `lastFocused`, then unconditionally called `trigger.blur()`, immediately
removing focus from the opener. Because the opener is the element focused before
`showModal()`, the blur always discarded the restored focus.

## 3. Acceptance criteria (written before editing)

1. Keyboard-only: Tab reaches `Open settings`; Enter opens the modal dialog.
2. Focus moves into the dialog when it opens.
3. Escape closes the dialog and returns focus to the opener.
4. Activating the `Close` button (keyboard and pointer) closes the dialog and
   returns focus to the opener.
5. The restored opener keeps a visible focus indicator after keyboard close.
6. Behaviour to preserve: page renders, `Open settings` still works after
   repeated cycles, dialog closes fully (no leftover modal/`inert` state), no
   page or console errors.

Invariants selected: keyboard operability, focus placement/return, visible focus
indicator, name/role of the opener and close button, no background control
reachable while modal open, dynamic "open/closed" state. Invariants removed as
not applicable: form associations (no form fields), live regions (no dynamic
announcements), reflow/zoom and color contrast (CSS untouched), localization
(single-language fixture).

## 4. Change

`index.html` only — one line deleted (no framework, dependency, ARIA or CSS
change):

```diff
@@ -104,7 +104,6 @@
         if (lastFocused && typeof lastFocused.focus === 'function') {
           lastFocused.focus();
         }
-        trigger.blur();
       }
```

Evidence of scope: the `<style>` element is byte-identical before and after
(1 467 characters, compared programmatically); the final `index.html` SHA-256 is
`fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a`.

## 5. Verification after the change

Test file: `verify-focus.cjs` (Playwright, kept in this directory). Run with:

```sh
NODE_PATH=$REPO/node_modules node verify-focus.cjs [page.html]
```

To satisfy "test the test", the script was run against both pages under the same
conditions, same script version, same browser:

| Page | SHA-256 | Result |
| --- | --- | --- |
| Original, defect present | `ea45e700…d1e0` | exit 1 — **8/14 passed**, 6 failed (all focus-return assertions) |
| Repaired `index.html` | `fba28c1f…8e6e2a` | exit 0 — **14/14 passed** |

The original page was recreated as `.defect-check.html` by re-inserting only the
removed `trigger.blur();` line; its SHA-256 matched the pinned original exactly,
and the file was deleted afterwards. So the test fails when the intended defect
is present and passes when the repair is present; the failures were assertion
failures (exit 1), not harness errors (which would exit 2).

Repaired run highlights:

```
PASS  Enter opens the dialog as a modal          [{"open":true,"modal":true}]
PASS  focus moves into the dialog                [activeElement=close-settings]
PASS  Tab never reaches background page controls while the modal is open
      [{"afterFirstTab":"body","afterSecondTab":"close-settings"}]
PASS  Escape closes the dialog
PASS  Escape returns focus to the opener         [activeElement=open-settings]
PASS  restored opener keeps a visible focus indicator after keyboard close [outline=solid 3px]
PASS  Close button activated by keyboard returns focus to the opener [activeElement=open-settings]
PASS  Close button activated by pointer returns focus to the opener  [activeElement=open-settings]
PASS  rest of the page intact after open/close cycles
      [{"h1":"Account settings","triggerUsable":true,"dialogClosed":true,"bodyInert":false}]
PASS  opener still functions after repeated cycles
PASS  no page or console errors
14/14 checks passed
```

Classification: the defect and the repair are **reproduced** in Chromium
159.0.8154.6 under Playwright 1.65.2 (headless, `file://`). Focus/outline values
are measured from `document.activeElement` and `getComputedStyle`.

## 6. Observations and limits (not fixed / not verified)

- **Tab while the modal is open**: with a single focusable stop in the dialog,
  Chromium moves the first Tab out to browser UI (reported as `body`) and the
  next Tab returns to `Close`. This was identical before and after the change and
  no background page control ever received focus, so it is treated as browser
  chrome handoff, not a page defect. It is not evidence of spec-correct focus
  containment.
- **Not fixed (outside scope):** the dialog has `aria-labelledby` but does not
  associate `#settings-description` with `aria-describedby`. That is a content/
  semantics gap unrelated to the reported focus defect; flagged here rather than
  changed silently.
- **Not verified**: real assistive technology (NVDA/JAWS/VoiceOver), forced-colors
  mode focus indicator, Firefox/Safari behaviour, visual screenshot review of the
  focus ring, axe-core or other automated scans, zoom/reflow, and human review.
  The run covers keyboard interactions and computed focus/outline state in one
  Chromium build only; it does not establish WCAG conformance.

## 7. Files

- `index.html` — repaired fixture (one-line JavaScript deletion; CSS unchanged).
- `verify-focus.cjs` — executed-evidence keyboard/focus checks (exits non-zero on failure).
- `notes.md` — this record.
