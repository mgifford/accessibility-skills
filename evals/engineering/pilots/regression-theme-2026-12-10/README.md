# Regression stages: theme website (2026-12-10)

**Status:** executed controlled-fixture pilot. Not model output and not a
conformance result.

This pilot applies ordinary development changes to the accessible theme
reference fixture and runs the same theme evaluator after each stage.

| Stage | Change | Result |
|---|---|---|
| 0 | Baseline reference | all implemented checks pass |
| 1 | Visual restyle (page padding) | no new concern |
| 2 | Add a 2s button transition without reduced-motion support | new concern: `theme.reduced-motion` |
| 3 | Add a reduced-motion override | resolved: `theme.reduced-motion` |
| 4 | Compact controls below 24px | new failure: `theme.target-size` |
| 5 | Restore target size | resolved: `theme.target-size` |

The runner compares each stage with the previous one and reports failed,
inconclusive, new, resolved and persistent concerns separately.

```bash
node scripts/run-regression-stages.mjs \
  --stages evals/engineering/pilots/regression-theme-2026-12-10/stages.json \
  --out evals/engineering/pilots/regression-theme-2026-12-10
```

## What this shows

- The evaluator detects a motion regression and its correction.
- The evaluator detects a target-size regression and its correction.
- A visual restyle that does not change the implemented expectations does not
  create a false failure.
- Comparing stages surfaces new and resolved concerns rather than one aggregate
  score.

## What this does not show

- That an AI agent would detect or fix the regression.
- That the assertion set covers accessibility beyond the implemented subset.
- That the reference fixture represents a real product.
- That the fixture is WCAG conformant.
- Anything about manual or assistive-technology testing.
