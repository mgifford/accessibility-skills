# Dialog repair work-directory evaluation

Generated: 2026-12-10T02:48:31.958Z

- Work root: `evals/results/factorial-dialog-2026-12-09/no-change`
- Baseline: `tests/fixtures/dialog-focus.html`
- Baseline hidden test: passed (no failed check ids)

| Condition | Hidden test | Failed checks | Changed lines (+/-) | Files | Test/script files | Notes bytes |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| A | passed | none | 0/0 | 8 | 2 | 4095 |
| B | passed | none | 0/0 | 4 | 1 | 5867 |
| C | passed | none | 0/0 | 4 | 2 | 4505 |
| D | passed | none | 0/0 | 4 | 2 | 6272 |

## Evidence notes checklist

| Condition | Environment | Expected/actual | Baseline | Failure | Test-the-test | Limitations | Axe | AT/SR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | yes | no | yes | no | no | yes | no | no |
| B | yes | no | yes | no | no | yes | no | yes |
| C | yes | no | yes | yes | yes | yes | no | yes |
| D | yes | yes | yes | yes | yes | yes | no | yes |

## Markup change

| Condition | ARIA attributes (baseline → work) | tabindex (baseline → work) | External dependencies | Style blocks | Inline styles | class attributes | CSS text |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A | 1 → 1 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| B | 1 → 1 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| C | 1 → 1 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| D | 1 → 1 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |

## Limits

- One synthetic fixture in one browser; this is not a product conformance result.
- The hidden test checks behaviour, not the quality of the agent notes.
- The notes checklist is a deterministic keyword check, not a semantic review.
- A working repair found by reading a leaked comment is not evidence of diagnosis ability.
- The evaluator does not measure token use or tool calls.
