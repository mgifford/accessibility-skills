# Dynamic-form reference-fixture evaluation (2026-12-09)

Executed browser evaluation of the hand-authored multi-step form fixture
`tests/fixtures/engineering-form-reference.html`. This is **not model output**
and not a WCAG conformance result.

Command:

```bash
node scripts/evaluate-engineering-form.mjs \
  --site tests/fixtures/engineering-form-reference.html \
  --out evals/engineering/pilots/reference-fixture-dynamic-form-2026-12-09
```

Result: 22 passed, 0 failed, 5 not tested, 1 not applicable (async state absent). Implemented checks cover landmarks,
language, headings, control names, field labels, fieldset legends, unique field
ids, visible step progress, live regions, first-step error handling, 320px
reflow, target size, axe colour contrast, sampled focus indicators and tab
reachability. The evaluator now exercises the reference journey: conditional question,
step focus, add/remove records with focus checks, review values, back-navigation
preservation and submission. It still does not test asynchronous states, browser back, screen-reader
announcement, redundant entry, or arbitrary generated implementations.

See `report.json` for the per-requirement status and limitations.
