# Reverse-mutation evaluation: dialog focus restoration

**Status:** executed browser evidence for one fixture. It is not a WCAG
conformance result and not a substitute for screen-reader testing.

## 1. Question

Does the regression test detect the intended defect, not merely pass after a
repair?

A repair evaluation is weak if it only runs the fixed code. The test must also
fail when the defect is present. This evaluation checks three conditions for
each declared mutation:

| Condition | Purpose |
|---|---|
| Original defective implementation | Establish that the test detects the problem |
| Corrected implementation | Establish that the repair passes |
| Corrected implementation with the defect reintroduced | Establish that the regression test detects recurrence |

## 2. Fixture and test

- Fixture: [`tests/fixtures/dialog-focus.html`](../tests/fixtures/dialog-focus.html)
  — a native `<dialog>` opened by a button, with a name, a close button and
  manual focus restoration.
- Test: [`tests/test-dialog-focus.mjs`](../tests/test-dialog-focus.mjs) — 12
  browser checks covering role and name, keyboard opening, focus moving inside,
  modal state, background inertness, axe violations, Escape closing, focus
  restoration after Escape and after the Close button, and script errors.
- Mutations: [`tests/fixtures/dialog-focus.mutations.json`](../tests/fixtures/dialog-focus.mutations.json).

The test distinguishes setup errors (exit `2`) from assertion failures (exit
`1`). A mutation counts as detected only when:

1. the test exits `1`;
2. no setup error was recorded;
3. every expected check id failed; and
4. no unexpected check id failed.

This reduces the chance that a missing dependency, a navigation failure or an
unrelated assertion is reported as detection of the intended defect. It does not
prove that the expected failures were caused by the mutation; the mutation and
the expected check ids have to be reviewed together.

## 3. Mutations

| Mutation | Intended defect | Expected failures |
|---|---|---|
| `focus-not-restored` | Closing the dialog blurs the trigger, leaving focus on the body | `focus-restore-escape/returns`, `focus-restore-button/returns` |
| `dialog-unnamed` | The dialog loses its accessible name | `name/dialog-role` |
| `non-modal-dialog` | `showModal()` becomes `show()`, so the background is not inert and Escape does not close it | `trap/modal-state`, `trap/background-inert`, `escape/closes` |

Each mutation is a small text replacement. The runner applies it to a temporary
copy and asserts that the replacement matched exactly once. The repository
fixture is never mutated.

## 4. Executed result

Command:

```bash
npm run test:mutation
```

Report: [`evals/results/dialog-mutation-2026-12-09/report.md`](../evals/results/dialog-mutation-2026-12-09/report.md)
and `report.json` in the same directory.

Summary:

| Mutation | Original defective | Corrected | Defect reintroduced |
|---|---|---|---|
| `focus-not-restored` | detected | passed all 12 checks | detected |
| `dialog-unnamed` | detected | passed all 12 checks | detected |
| `non-modal-dialog` | detected | passed all 12 checks | detected |

- Mutations detected at the original defective implementation: 3/3.
- Mutations detected after reintroducing the defect into the corrected
  implementation: 3/3.
- Corrected implementation passed every check: yes.
- Unexpected failures in the mutated runs: none beyond the declared expected
  checks. The runner counts detection only when that is true.

The report records the base revision, whether the working tree was dirty at run
time, the browser and Playwright versions, the platform, the fixture, test and
mutation-definition hashes, and every failed check id. The `report.json` file is
the authoritative record; this table is a summary. The published run is from a
clean tree at the commit recorded in the report; if the tree was dirty, the
report says so and the result is a working-tree observation, not a claim about a
committed revision.

## 5. What this establishes

- For these three mutations, in Chromium via Playwright, the test fails on the
  defective implementation and passes on the corrected one.
- The test detects the intended defect after the defect is reintroduced into the
  corrected implementation.
- The corrected fixture passes the functional and axe checks in the test.
- The test's expected failure ids are specific enough to distinguish the
  intended defect from a setup error.

## 6. What this does not establish

- It does not establish WCAG conformance for the fixture or for a product.
- It does not test a screen reader, a real assistive technology, or disabled
  users.
- It does not prove the test catches every possible focus defect. It proves
  sensitivity to three declared mutations.
- The original defective implementation and the reverse mutation apply the same
  replacement to the same corrected base. They carry different header comments,
  so their file hashes differ; they are separate artifacts and runs, not
  independent discoveries.
- The fixture is synthetic. A real dialog may depend on a framework, design
  system, routing or authorization behaviour that the fixture does not model.
- The test runs in one browser. Other browsers may differ.

## 7. Reproduction

```bash
node tests/test-dialog-focus.mjs
node scripts/run-mutation-eval.mjs
node scripts/validate-evidence-record.mjs evals/results/dialog-mutation-2026-12-09/evidence-record.json
```

The first command runs the corrected fixture. The second regenerates the
mutation report. The third validates the evaluation record against the evidence
levels.

## 8. Invariants used to select the checks

The mutations declare applicable invariants from
[`evals/invariants.json`](../evals/invariants.json):

- keyboard operability;
- focus visibility and order;
- names, roles and states.

Those invariants guided the checks but do not replace WCAG. A passing check is
evidence for that check in this environment, not a conformance result.
