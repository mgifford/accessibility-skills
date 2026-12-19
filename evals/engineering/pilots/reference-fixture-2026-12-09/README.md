# Reference-fixture evaluation (2026-12-09)

Executed browser evaluation of the hand-authored theme fixture
`tests/fixtures/engineering-theme-reference.html`. This is **not model output**
and not a WCAG conformance result.

Command:

```bash
node scripts/evaluate-engineering-site.mjs \
  --site tests/fixtures/engineering-theme-reference.html \
  --out evals/engineering/pilots/reference-fixture-2026-12-09
```

Result: 19 passed, 0 failed, 4 not tested, 1 not applicable. Implemented checks cover landmarks,
language, headings, control names, axe colour contrast, 320px reflow, non-link
target size, sampled focus indicators, emulated system colour scheme, explicit
theme override, preference persistence after reload, forced-colours visibility
and reduced-motion duration. The remaining contract requirements are reported as
not tested; they are not passes.

See `report.json` for the per-requirement status and limitations.
