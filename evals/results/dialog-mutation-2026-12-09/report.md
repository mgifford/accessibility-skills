# Dialog focus: reverse-mutation evaluation

> Executed browser evidence for one fixture. Not a WCAG conformance result.

- Generated: 2026-12-10T01:54:41.467Z
- Base revision: `c718a2a603c453cb7d7bb02bd11914068db9730b`
- Fixture: `tests/fixtures/dialog-focus.html`
- Test: `tests/test-dialog-focus.mjs`
- Browser: Chromium

| Mutation | Original defective | Corrected | Defect reintroduced |
|---|---|---|---|
| focus-not-restored | detected: focus-restore-escape/returns, focus-restore-button/returns | test passed | detected: focus-restore-escape/returns, focus-restore-button/returns |
| dialog-unnamed | detected: name/dialog-role | test passed | detected: name/dialog-role |
| non-modal-dialog | detected: trap/modal-state, trap/background-inert, escape/closes | test passed | detected: trap/modal-state, trap/background-inert, escape/closes |

## Summary

- Mutations: 3
- Detected at the original defective implementation: 3/3
- Detected after reintroducing the defect into the corrected implementation: 3/3
- Corrected implementation passed every check: yes

## Applicable invariants

- **focus-not-restored**: keyboard-operable, focus-visible-order, semantics-name-role-state
- **dialog-unnamed**: semantics-name-role-state, focus-visible-order
- **non-modal-dialog**: keyboard-operable, focus-visible-order, semantics-name-role-state

## Limitations

- One fixture in one browser; this is not a conformance result for a product.
- The defect and the reverse mutation are the same text change applied to the same corrected base. They are separate artifacts and runs, not independent discoveries.
- The test uses Chromium through Playwright; it is not a screen-reader test.
- The mutations are deliberately narrow text changes; they do not exhaust the failure modes of a real dialog.
- A test failure counts as detection only when the expected check ids failed and no setup error was recorded.
