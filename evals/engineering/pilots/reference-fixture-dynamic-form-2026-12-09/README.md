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

Result: 15 passed, 0 failed, 13 not tested. Implemented checks cover landmarks,
language, headings, control names, field labels, fieldset legends, unique field
ids, visible step progress, live regions, first-step error handling, 320px
reflow, target size, axe colour contrast, sampled focus indicators and tab
reachability. The full multi-step journey, add/remove records, review, recovery,
async states and confirmation are **not tested** by this evaluator.

See `report.json` for the per-requirement status and limitations.
