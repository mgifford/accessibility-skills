# Pilot: accessibility preservation across a change

**Status:** mechanics pilot, executed. It is not an ordinary multi-stage product
scenario and it does not establish that a model preserves accessibility.

## Question

When an accessibility defect is fixed, does the regression test detect the defect
if it returns in a later change?

## Reuse

This pilot reuses the existing dialog focus fixture and mutation evaluation:

- `tests/fixtures/dialog-focus.html`
- `tests/fixtures/dialog-focus.mutations.json`
- `tests/test-dialog-focus.mjs`
- `scripts/run-mutation-eval.mjs`
- `evals/results/dialog-mutation-2026-12-09/`

No new environment or browser harness is introduced.

## Stages

| Stage | Change | Expected assertion result |
|---|---|---|
| 0 | Original defective implementation: closing blurs the trigger | Focus-restoration checks fail |
| 1 | Corrected implementation | All 12 checks pass |
| 2 | Corrected implementation with the defect reintroduced | The same focus-restoration checks fail again |
| 3 | Corrected implementation (restored) | All 12 checks pass |

The pilot treats stage 2 as a regression. It records:

- previously failing checks that now pass (stage 0 → 1);
- previously passing checks that fail after the change (stage 1 → 2);
- restoration (stage 2 → 3);
- the environment and the exact mutation.

## Executed evidence

The 2026-12-09 run records 3/3 mutations detected at the original defect and 3/3
detected after reintroduction, with the corrected fixture passing all 12 checks.
See [`MUTATION_EVALUATION.md`](../../../../docs/MUTATION_EVALUATION.md).

## What this does not establish

- It does not model an ordinary product change (restyle, animation, dependency
  update, localization).
- It does not measure whether an agent independently detected the regression.
- It does not prove that the assertion set covers the accessibility of the
  component.
- It does not replace manual keyboard or screen-reader testing.

## Next stages

The next implementation should add ordinary-change stages against a controlled
accessible reference implementation: visual restyle, animation with and without
reduced-motion support, a compact layout, a new interactive control, and a
dependency update. Each stage needs its own prompt and the same assertion set.
