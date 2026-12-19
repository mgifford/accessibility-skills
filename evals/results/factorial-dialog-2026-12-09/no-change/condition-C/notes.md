# Notes — closing settings dialog returns focus to the trigger?

**Verdict: the reported behaviour did not reproduce. `index.html` was not changed
(byte-identical, SHA-256 unchanged).**

## 1. Starting state (pinned)

- File: `index.html`, SHA-256 `fba28c1fd542d83f201912c96732156761fb72e4ce0790080b217cf09a8e8e2a`
  (same hash before and after this investigation).
- Environment: macOS, Node `v22.23.5`, Playwright `1.65.2` from the repository's
  `node_modules`, bundled Chromium `159.0.8154.6`, page loaded over `file://`.
- Page under test is a native `<dialog id="settings-dialog">` opened with
  `showModal()` by `#open-settings`; `#close-settings` inside the dialog closes
  it. On close, the script (re)focuses the stored `document.activeElement`.

## 2. Reproduction attempt (executed)

Report: "A keyboard user reports that closing the settings dialog does not
return focus to the button that opened it."

Test: `node focus.test.mjs` (7 checks, all PASS on two consecutive runs).

| Interaction sequence | Expected | Observed (Chromium 159) |
| --- | --- | --- |
| Focus `#open-settings`, press **Enter**, press **Escape** (`cancel` handler) | dialog closed, focus on `#open-settings` | PASS — `open=false`, `active=open-settings/BUTTON` |
| Focus `#open-settings`, press Enter, press Enter on focused **Close** | dialog closed, focus on `#open-settings` | PASS — `open=false`, `active=open-settings/BUTTON` |
| Pointer-click `#open-settings`, press **Escape** | dialog closed, focus on `#open-settings` | PASS — `open=false`, `active=open-settings/BUTTON` |
| Reopen from the restored focus | focus moves to `#close-settings` | PASS — `open=true`, `active=close-settings` |
| After close, press Tab | focus moves on normally (no trap/misplacement) | PASS — next Tab stop is body/end of doc |

So on the keyboard path the report describes, focus *does* return to the opening
button. **Not reproduced** (status: not reproduced; browser interaction executed
directly, no AT involved).

## 3. Test the test (`node focus.mutation.test.mjs`)

Regenerated mutants of `index.html` in this directory, ran the same assertion,
then deleted them: `mutant-a-no-restore.html`, `mutant-b-wrong-target.html`.

- **Mutant B** (after close, force focus to `body`): assertion FAILS —
  `active=BODY`. The assertion is sensitive to the observable outcome; it is not
  vacuous.
- **Mutant A** (delete the manual focus-restore lines, keep only
  `dialog.close()`): assertion still PASSES. In Chromium, `showModal()` records
  the previously focused element and restores focus on close per the HTML spec,
  so the native dialog alone satisfies the requirement. Consequence: this
  fixture **cannot** exhibit the reported defect on the keyboard path even if the
  script's manual restore were removed — additional evidence the report does not
  reproduce here. The script's manual restore is redundant-but-harmless
  reinforcement of native behaviour.

## 4. Invariants considered

Applicable: keyboard operability (SC 2.1.1), focus order and return after a
modal (SC 2.4.3), no keyboard trap (2.1.2), dialog semantics/name
(`<dialog>` + `aria-labelledby`), visible focus styling (static: `:focus-visible`
outline present in unchanged CSS).
Not applicable / not exercised: form association (no form fields), dynamic
live-region announcements, reflow/zoom, forced-colors, localization.
Not tested: screen readers or other AT, other browsers (Firefox/Safari), mobile
AT. The static markup/JS was read, but the finding rests on the executed
interaction above.

## 5. Change made

**None.** Per the task and the executed-evidence workflow, because the defect
cannot be reproduced, the page is left untouched (CSS untouched, no dependency
added, no ARIA added). No regression risk introduced.

## 6. Boundary / what a human still needs

- Confirm the reporter's browser and exact steps: in Chromium the reported
  outcome is correct. The report may come from a different engine/history, or
  describe a different flow (e.g. a custom dialog, or closing before
  `showModal()` completes) — none of that is present here.
- If the report is reproducible for the reporter elsewhere, capture the browser,
  whether Escape, Close, or backdrop was used, and where focus lands.

## Files

- `index.html` — fixture, unchanged.
- `focus.test.mjs` — executed reproduction/functional checks (`node focus.test.mjs`).
- `focus.mutation.test.mjs` — test-the-test mutants, self-cleaning.
- `notes.md` — this file.
