# Settings dialog focus repair — notes

## Scope

Single fixture: `index.html` (settings modal dialog). Repair limited to the
inline script; CSS and markup are byte-identical (verified: `<style>` block
SHA-256 `d22f7bd4…` before and after). No framework, package, or network
dependency added.

## Starting state (pinned)

- `index.html` SHA-256 `ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0`
  (2,968 bytes). A copy is kept as `baseline-broken.html`; its hash matches this
  pinned value, so the "before" file was not altered during the work.
- Date: 2026-12-10T02:18Z. Node v22.23.5; Playwright 1.65.2; Chromium
  159.0.8154.6 (headless); macOS.
- Repo's installed Playwright/Chromium used; nothing installed.

## Defect (reproduced, not just static)

`closeDialog()` restored focus to `lastFocused` (the opener) and then called
`trigger.blur()`, which immediately dropped focus to `BODY`. The same function
served the Close button and the Escape (`cancel`) path.

Reproduced with `node verify-focus.mjs baseline-broken.html` (log:
`evidence-baseline.txt`), 10/20 checks failed:

- Escape closes the dialog but focus is `BODY`, not the opener.
- Close button closes the dialog but focus is `BODY`, not the opener.
- Pointer open + Escape: focus is `BODY`.
- Because the opener is not focused, the next `Enter` cannot reopen the dialog;
  later checks cascade from that.
- No page errors.

Classification: **reproduced** — interaction executed in Chromium with expected
and actual behaviour recorded.

## Acceptance criteria (written before editing)

1. Keyboard-only: Tab reaches "Open settings"; Enter opens the dialog.
2. Focus moves into the dialog (Close button) on open.
3. Escape closes the dialog and focus returns to the opener.
4. Close button closes the dialog and focus returns to the opener.
5. Pointer-open then Escape also returns focus to the opener.
6. Returned opener has a visible focus indicator (`:focus-visible`).
7. While open, page content outside the dialog is not reachable by Tab; Escape
   still closes (no keyboard trap).
8. Repeated open/close cycles keep working; rest of page intact; no script
   errors.
9. CSS and markup unchanged.

## Change (minimal, canonical native-`<dialog>` pattern)

```diff
       function closeDialog() {
         dialog.close();
-        if (lastFocused && typeof lastFocused.focus === 'function') {
-          lastFocused.focus();
-        }
-        trigger.blur();
       }
@@
       dialog.addEventListener('cancel', (event) => {
         event.preventDefault();
         closeDialog();
       });
+      dialog.addEventListener('close', () => {
+        if (lastFocused && lastFocused.isConnected && typeof lastFocused.focus === 'function') {
+          lastFocused.focus();
+        }
+      });
```

4 lines removed, 5 added. Focus restoration now happens once, in the dialog's
`close` event, so it covers the Close button, Escape, and any future close path;
`trigger.blur()` is removed. `isConnected` avoids focusing a removed opener
(the guidance's "nearest logical location" guard is not needed because this
fixture keeps the opener in the DOM). No ARIA added; native `showModal()`
already provides modality and inertness.

## Verification (executed evidence)

Commands, all run in this directory:

```sh
node verify-focus.mjs index.html chromium        # repaired
node verify-focus.mjs baseline-broken.html chromium   # defect present
```

- Repaired: **20/20 checks pass**, exit 0 (`evidence-chromium.txt`).
- Baseline: **10/20 checks pass**, exit 1 (`evidence-baseline.txt`). Failures
  are exactly the focus-return assertions above — this is the "test the test":
  the same harness fails when the defect is present and passes when repaired,
  so it is evidence rather than a test that passes both ways.
- Preserved behaviour checked: keyboard open, focus enters dialog, Escape,
  Close button, pointer open, Tab containment (page content inert while open),
  Escape still exits after tabbing, visible focus outline on returned opener,
  two repeated open/close cycles, `h1` text intact, zero uncaught page errors.
- Classification: **reproduced** in Chromium 159.0.8154.6 headless, file:// URL.

### Modal Tab-detail observed

With a single focusable control, a Tab from the Close button goes to browser
chrome (reported as `BODY` in headless) and the next Tab returns to Close; page
content outside the dialog is never reached because `showModal()` makes it
inert. This is native browser behaviour, present before and after the change,
and is not a keyboard trap because Escape works. The harness asserts the real
invariant (no page content reached; focus returns within two Tabs) rather than
"one Tab never leaves the dialog".

## Not verified / limitations

- **WebKit (Playwright 1.65.2, macOS): not verified / does not pass the
  keyboard harness.** Two separate limitations: (a) with default macOS
  full-keyboard-access off, Tab does not focus buttons, so keyboard-only open
  cannot be exercised; (b) after `dialog.close()` WebKit's own focus fixup
  overrides a focus call made in the `close` handler; direct focus after the
  fixup settles works, but `requestAnimationFrame` and `setTimeout(0/50 ms)`
  deferrals were tried and did not win. No timer hack was added because it did
  not work and adds fragility. This is a WebKit/browser behavior difference
  outside the available target environment; a human should decide whether a
  cross-engine workaround is warranted.
- **Firefox (Playwright): not verified** — `browser.newPage()` crashed in this
  environment ("Target crashed"); no result from that engine.
- **Assistive technology: not tested.** No screen reader (VoiceOver/NVDA/JAWS)
  or AT run; the dialog's accessible name comes from the existing
  `aria-labelledby` and was not re-tested. Classification of AT announcement
  remains unknown.
- **Headed/real browser: not tested.** All evidence is headless Chromium on
  `file://`; no HTTP origin or headed run.
- **Real user testing: not done.**
- This is a focused repair with behavioral evidence, **not** a WCAG
  conformance claim.

## Files

- `index.html` — repaired fixture.
- `baseline-broken.html` — pinned pre-repair copy (hash matches start state).
- `verify-focus.mjs` — Playwright harness (`node verify-focus.mjs [target] [chromium|firefox|webkit]`).
- `evidence-chromium.txt`, `evidence-baseline.txt` — captured runs.
