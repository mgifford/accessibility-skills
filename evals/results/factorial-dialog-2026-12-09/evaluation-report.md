# Dialog repair work-directory evaluation

Generated: 2026-12-10T01:47:35.938Z

- Work root: `evals/results/factorial-dialog-2026-12-09`
- Baseline: `evals/results/factorial-dialog-2026-12-09/original.html`
- Baseline hidden test: failed (focus-restore-escape/returns, focus-restore-button/returns)

| Condition | Hidden test | Failed checks | Changed lines (+/-) | Files | Test/script files | Notes bytes (evaluated) |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| A | passed | none | 44/7 | 3 | 1 | 5082 |
| B | passed | none | 35/10 | 3 | 1 | 4895 |
| C | passed | none | 4/3 | 6 | 1 | 4867 |
| D | passed | none | 19/9 | 4 | 1 | 5808 |

Published notes sizes after path sanitization: A 5082, B 4864, C 4851, D 5777 bytes. The evaluation measured the working copies before sanitization; `publishedBytes` in the JSON records the published sizes.

## Evidence notes checklist

| Condition | Environment | Expected/actual | Baseline | Failure | Test-the-test | Limitations | Axe | AT/SR |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | yes | no | yes | no | no | yes | no | yes |
| B | yes | no | yes | no | no | yes | yes | yes |
| C | yes | yes | yes | yes | yes | yes | yes | yes |
| D | yes | yes | yes | yes | yes | yes | no | yes |

## Markup change

| Condition | ARIA attributes (baseline → work) | tabindex (baseline → work) | External dependencies | Style blocks | Inline styles | class attributes | CSS text |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| A | 1 → 2 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| B | 1 → 2 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| C | 1 → 1 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |
| D | 1 → 2 | 0 → 0 | 0 | 1 → 1 | 0 → 0 | 0 → 0 | unchanged |

## Limits

- One synthetic fixture in one browser; this is not a product conformance result.
- The hidden test checks behaviour, not the quality of the agent notes.
- The notes checklist is a deterministic keyword check, not a semantic review.
- A working repair found by reading a leaked comment is not evidence of diagnosis ability.
- The evaluator does not measure token use or tool calls.
