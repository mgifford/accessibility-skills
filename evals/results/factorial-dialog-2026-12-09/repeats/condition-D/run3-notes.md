# Settings dialog focus-return repair — notes

Run: `factorial-repeat-2026-12-09/repeat3/condition-D/work` — 2026-12-09.

## Starting state (pinned)

- Fixture: `index.html`, sha256 `ea45e7002504ad05a23788ca914f6813e906573860758b40bf64f5fcde09d1e0`.
  Pristine copy kept as `index.before.html` (same hash).
- Environment: macOS arm64, Node v22.23.5, Playwright 1.65.2, Chromium 159.0.8154.6
  (Playwright/Chromium from the repository `node_modules`; no new dependency,
  package, or network access was added).
- Page served as `file://` from this directory; no local server used.

## Acceptance criteria (observable)

1. `Open settings` is reachable with Tab and opens the dialog with Enter/Space.
2. On open, focus moves inside the dialog (the Close button is its only control).
3. Escape closes the dialog and returns focus to the opener.
4. Activating the Close button closes the dialog and returns focus to the opener.
5. Repeat open/close cycles behave the same; pointer activation still works.
6. No other page control takes focus while the dialog is open (modal isolation).
7. The opener keeps a visible focus indicator; the surrounding page is unchanged.
8. CSS is unchanged and no dependency is added.

## Baseline — reproduced failure

`node test-focus.mjs index.before.html` → **11/15 checks passed**, exit 1
(full output in `baseline-failure.txt`). Failure detail: after Escape or the
Close button, `document.activeElement` was `<body>`, not `#open-settings`.

Root cause (static read + confirmed by execution): `closeDialog()` called
`dialog.close()`, then `lastFocused.focus()`, and then `trigger.blur()`.
The final `blur()` discarded the focus that had just been restored, so focus
fell to `<body>`. The same handler served Escape (`cancel` → `preventDefault()`
→ `closeDialog()`) and the Close button, so all three close paths failed.

Severity per the keyboard guidance's dialog rules: incorrect dialog focus
management is **Critical** for keyboard/AT users (loss of place after every
close). Evidence level: **reproduced** in Chromium 159.

## Change

`diff -u index.before.html index.html` (also recorded in `diff.txt`):

- `closeDialog()` now only calls `dialog.close()`; the `trigger.blur()` and the
  premature restore were removed.
- Focus restoration moved to the dialog's `close` event: focus returns to the
  element that was focused before opening, falling back to the opener if that
  element is no longer connected. `lastFocused` is cleared after use.
- One adjacent one-attribute fix: the existing description paragraph is now
  associated with the dialog via `aria-describedby="settings-description"`
  (the dialog already named itself with `aria-labelledby`; the description was
  present but unassociated). No other markup changed.
- No CSS changed: the `<style>` block hash is identical before/after
  (`d22f7bd426c34c6c253ccbcaaa36b813a13428ff9ece5a5321a582e3b7815abf`).
- No framework, package, network call, ARIA replacement, or `tabindex` added;
  the solution stays on native `<dialog>`/`showModal()`.

## Verification (executed)

`node test-focus.mjs` (repaired `index.html`) → **15/15 checks passed**, exit 0
(full output in `after-pass.txt`). The checks drive real keyboard input in
Chromium: Tab to the opener, Enter to open, Tab sequence while open,
Escape to close, keyboard re-open, Enter on Close, a second open/close cycle,
then a pointer open/close cycle. After each close, active element is verified to
be `#open-settings`.

**Test the test:** the same script and browser, run against the untouched
baseline (`node test-focus.mjs index.before.html`), fails exactly on the
focus-return assertions (11/15); against the repair it passes 15/15. The failure
is the intended defect, not an environment error, so the test detects the bug.

Supplementary automated scan: `node scan-axe.mjs` → 0 violations in both the
closed and open dialog states, before and after the change
(axe-core 4.14.1, WCAG 2.0/2.1 A+AA tags). An axe scan does not detect focus
return and does not establish conformance; it only shows no new automated
violations within that rule set.

## What I could not verify

- Real assistive technology (VoiceOver/NVDA/JAWS) and the `aria-describedby`
  announcement: not installed/available in this environment; untested.
- Browsers other than Chromium 159: Firefox and Safari were not run. Native
  dialog focus restoration is UA-dependent; the explicit `close`-event handler
  is intended to make the behaviour consistent, but that is unverified there.
- Forced-colors/high-contrast mode, dark mode, 200%/400% zoom and 320 px
  reflow: not exercised; only the static CSS rule and its computed 3 px solid
  `:focus-visible` outline were checked in the default light scheme.
- The "trigger removed while dialog is open" fallback branch
  (`returnTo = trigger`) exists but was not exercised; it is a defensive branch
  for a contrived state.
- Chromium moves Tab focus to browser chrome (`activeElement` becomes `<body>`)
  after the dialog's only focusable control. That is UA/browser-UI behaviour
  outside page control and not a page focus escape: the test verifies no page
  content outside the dialog can take focus, rather than force a custom focus
  trap, which the guidance does not require for a native modal dialog and which
  would block access to browser chrome.
- This is a single-page fixture on `file://`; no production integration, screen
  reader order, or session persistence was in scope.

## Files

- `index.html` — repaired fixture.
- `index.before.html` — pristine baseline (for the before/after evidence).
- `test-focus.mjs` — keyboard regression test (`node test-focus.mjs [fixture]`).
- `baseline-failure.txt`, `after-pass.txt` — executed evidence outputs.
- `scan-axe.mjs` — supplementary axe-core scan.
- `diff.txt` — the change diff.
