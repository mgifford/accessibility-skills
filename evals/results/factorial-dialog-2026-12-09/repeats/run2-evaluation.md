# Dialog repair work-directory evaluation

Generated: 2026-12-10T02:21:39.695Z

- Work root: `evals/results/factorial-dialog-2026-12-09/repeats`
- Baseline: `evals/results/factorial-dialog-2026-12-09/original.html`
- Baseline hidden test: failed (focus-restore-escape/returns, focus-restore-button/returns)

| Condition | Hidden test | Failed checks | Changed lines (+/-) | Files | Test/script files | Notes bytes |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| A | passed | none | 5/9 | 4 | 1 | 4833 |
| B | passed | none | 21/6 | 3 | 1 | 4521 |
| C | passed | none | 0/1 | 3 | 1 | 6731 |
| D | passed | none | 5/4 | 6 | 1 | 6416 |

## Evidence notes checklist

| Condition | Environment | Expected/actual | Baseline | Failure | Test-the-test | Limitations | Axe | AT/SR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | no | no | no | no | no | yes | yes | yes |
| B | yes | no | yes | yes | no | yes | yes | yes |
| C | yes | no | yes | yes | yes | yes | yes | yes |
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
